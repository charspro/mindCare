"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Brain, ChevronRight, ChevronLeft } from "lucide-react";

const preguntas = [
  {
    id: 1,
    texto: "¿Con qué frecuencia te sientes nervioso o ansioso?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 2,
    texto: "¿Tienes dificultad para controlar tus preocupaciones?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 3,
    texto: "¿Te sientes inquieto o con dificultad para relajarte?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 4,
    texto: "¿Te irritas con facilidad?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 5,
    texto: "¿Sientes miedo de que algo terrible pueda pasar?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 6,
    texto: "¿Tienes problemas para concentrarte en tus estudios?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 7,
    texto: "¿Experimentas tensión muscular o dolores físicos por estrés?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 8,
    texto: "¿Tienes dificultad para dormir por preocupaciones?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 9,
    texto: "¿Evitas situaciones sociales o académicas por ansiedad?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
  {
    id: 10,
    texto: "¿Sientes que la ansiedad afecta tu rendimiento académico?",
    opciones: [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ],
  },
];

export default function TestInicialPage() {
  const router = useRouter();
  const supabase = createClient();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleRespuesta = (preguntaId: number, valor: number) => {
    setRespuestas({ ...respuestas, [preguntaId]: valor });
  };

  const calculateNivel = (puntaje: number): string => {
    if (puntaje <= 10) return "bajo";
    if (puntaje <= 20) return "moderado";
    if (puntaje <= 30) return "alto";
    return "muy_alto";
  };

  const handleSubmit = async () => {
    if (Object.keys(respuestas).length < preguntas.length) {
      toast.error("Por favor responde todas las preguntas");
      return;
    }

    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Error de autenticación");
      setSubmitting(false);
      return;
    }

    const puntajeTotal = Object.values(respuestas).reduce((a, b) => a + b, 0);
    const nivelAnsiedad = calculateNivel(puntajeTotal);

    const { error: testError } = await supabase.from("test_ansiedad").insert({
      estudiante_id: user.id,
      respuestas: respuestas,
      puntaje_total: puntajeTotal,
      nivel_ansiedad: nivelAnsiedad,
      es_test_inicial: true,
    });

    if (testError) {
      toast.error("Error al guardar el test");
      setSubmitting(false);
      return;
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        test_inicial_completado: true,
        nivel_ansiedad_inicial: nivelAnsiedad,
      })
      .eq("id", user.id);

    if (profileError) {
      toast.error("Error al actualizar perfil");
      setSubmitting(false);
      return;
    }

    toast.success("¡Test completado exitosamente!");
    router.push("/estudiante");
  };

  const preguntaActual = preguntas[currentQuestion];
  const progress = ((currentQuestion + 1) / preguntas.length) * 100;

  return (
    <div className="min-h-screen gradient-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-4 animate-float">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Test Inicial de Ansiedad</h1>
          <p className="text-white/80">
            Este test nos ayudará a conocer mejor tu situación actual
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur rounded-full h-3 mb-8 overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="bg-white rounded-3xl p-8 card-shadow">
          <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
            <span>Pregunta {currentQuestion + 1} de {preguntas.length}</span>
            <span>{Math.round(progress)}% completado</span>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mb-6">{preguntaActual.texto}</h2>

          <div className="space-y-3 mb-8">
            {preguntaActual.opciones.map((opcion) => (
              <button
                key={opcion.valor}
                onClick={() => handleRespuesta(preguntaActual.id, opcion.valor)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                  respuestas[preguntaActual.id] === opcion.valor
                    ? "border-[#3BB4C1] bg-[#3BB4C1]/10 text-[#3BB4C1]"
                    : "border-gray-200 hover:border-[#3BB4C1]/50"
                }`}
              >
                <span className="font-medium">{opcion.texto}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              Anterior
            </button>

            {currentQuestion === preguntas.length - 1 ? (
              <button
                onClick={handleSubmit}
                disabled={submitting || Object.keys(respuestas).length < preguntas.length}
                className="btn-primary disabled:opacity-50"
              >
                {submitting ? "Guardando..." : "Finalizar Test"}
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestion(Math.min(preguntas.length - 1, currentQuestion + 1))}
                disabled={respuestas[preguntaActual.id] === undefined}
                className="flex items-center gap-2 text-[#3BB4C1] font-semibold hover:text-[#2A9BA7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Siguiente
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-white/60 mt-6 text-sm">
          Tus respuestas son confidenciales y solo serán visibles para tu psicólogo asignado
        </p>
      </div>
    </div>
  );
}
