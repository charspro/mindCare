"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  Brain,
  LogOut,
  Calendar,
  Heart,
  Sparkles,
  Video,
  ClipboardList,
  User,
  Plus,
  Clock,
  Info,
} from "lucide-react";
import { AppointmentModal } from "@/components/AppointmentModal";
import { ActivityPlayer } from "@/components/ActivityPlayer";

interface Profile {
  id: string;
  nombres: string;
  apellidos: string;
  codigo_generado: string;
  psicologo_asignado_id: string;
}

interface Psicologo {
  id: string;
  nombres: string;
  apellidos: string;
  especialidad: string;
}

interface Cita {
  id: string;
  fecha: string;
  hora: string;
  estado: string;
  observacion_psicologo: string;
  fecha_sugerida: string;
  hora_sugerida: string;
}

interface Actividad {
  id: string;
  fecha_inicio: string;
  fecha_entrega: string;
  estado: string;
  descripcion_personalizada: string;
  actividad: {
    titulo: string;
    descripcion: string;
    tipo_recurso: string;
  };
}

interface Sesion {
  id: string;
  titulo: string;
  fecha_hora: string;
  enlace_zoom: string;
  estado: string;
}

const emojis = [
  { id: "muy_feliz", emoji: "😄", label: "Muy feliz", color: "#4CAF50" },
  { id: "feliz", emoji: "🙂", label: "Feliz", color: "#8BC34A" },
  { id: "neutral", emoji: "😐", label: "Neutral", color: "#FFC107" },
  { id: "triste", emoji: "😟", label: "Triste", color: "#FF9800" },
  { id: "muy_triste", emoji: "😣", label: "Muy triste", color: "#F44336" },
];

const motivationalMessages = [
  "¡Cada día es una nueva oportunidad para crecer!",
  "Recuerda: está bien no estar bien a veces.",
  "Tu bienestar mental es tan importante como tu salud física.",
  "Pequeños pasos llevan a grandes cambios.",
  "Eres más fuerte de lo que crees.",
  "Tómate un momento para respirar profundo.",
  "Celebra tus pequeños logros de hoy.",
];

export default function EstudianteDashboard() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [psicologo, setPsicologo] = useState<Psicologo | null>(null);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [todayEmotion, setTodayEmotion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingEmotion, setSavingEmotion] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [activeActivity, setActiveActivity] = useState<Actividad | null>(null);

  const randomMessage =
    motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];

  useEffect(() => {
    const fetchData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth");
      return;
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*, psicologo:psicologo_asignado_id(id, nombres, apellidos, especialidad)")
      .eq("id", user.id)
      .single();

    if (profileData) {
      setProfile(profileData);
      setPsicologo(profileData.psicologo);
    }

    const { data: actividadesData } = await supabase
      .from("actividades_asignadas")
      .select("*, actividad:actividad_id(titulo, descripcion, tipo_recurso)")
      .eq("estudiante_id", user.id)
      .order("fecha_entrega", { ascending: true })
      .limit(5);

    if (actividadesData) {
      setActividades(actividadesData);
    }

    const { data: citasData } = await supabase
      .from("citas")
      .select("*")
      .eq("estudiante_id", user.id)
      .order("fecha", { ascending: false })
      .limit(5);

    if (citasData) {
      setCitas(citasData);
    }

    const { data: sesionesData } = await supabase
      .from("sesiones_zoom")
      .select("*")
      .eq("estudiante_id", user.id)
      .eq("estado", "programada")
      .order("fecha_hora", { ascending: true })
      .limit(3);

      if (sesionesData) {
        setSesiones(sesionesData);
      }

      const today = new Date().toISOString().split("T")[0];
      const { data: emotionData } = await supabase
        .from("registro_emociones")
        .select("emocion")
        .eq("estudiante_id", user.id)
        .eq("fecha", today)
        .single();

      if (emotionData) {
        setTodayEmotion(emotionData.emocion);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  const handleEmotionSelect = async (emotionId: string) => {
    setSavingEmotion(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const today = new Date().toISOString().split("T")[0];

    const { data: existing } = await supabase
      .from("registro_emociones")
      .select("id")
      .eq("estudiante_id", user.id)
      .eq("fecha", today)
      .single();

    if (existing) {
      await supabase
        .from("registro_emociones")
        .update({ emocion: emotionId })
        .eq("id", existing.id);
    } else {
      await supabase.from("registro_emociones").insert({
        estudiante_id: user.id,
        emocion: emotionId,
        fecha: today,
      });
    }

    setTodayEmotion(emotionId);
    setSavingEmotion(false);
    toast.success("¡Emoción registrada!");
  };

  const handleActivityFinish = async (puntaje: number) => {
    if (!activeActivity) return;

    const { error } = await supabase
      .from("actividades_asignadas")
      .update({
        estado: "completada",
        puntaje: puntaje,
        fecha_completada: new Date().toISOString(),
      })
      .eq("id", activeActivity.id);

    if (error) {
      toast.error("Error al guardar el progreso");
    } else {
      toast.success("¡Actividad completada!");
      setActiveActivity(null);
      fetchData();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Cargando tu espacio...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="gradient-bg p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">MindCare</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-white hidden sm:block">
              <p className="font-semibold">{profile?.nombres} {profile?.apellidos}</p>
              <p className="text-sm text-white/70">{profile?.codigo_generado}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            >
              <LogOut className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] rounded-3xl p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-6 h-6 animate-pulse-soft" />
              <span className="text-white/80 text-sm">Mensaje del día</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-4">{randomMessage}</h1>
            <p className="text-white/80">
              ¡Hola {profile?.nombres}! Esperamos que tengas un excelente día.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 card-shadow mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Heart className="w-6 h-6 text-[#3BB4C1]" />
            <h2 className="text-xl font-bold text-gray-800">¿Cómo te sientes hoy?</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {emojis.map((item) => (
              <button
                key={item.id}
                onClick={() => handleEmotionSelect(item.id)}
                disabled={savingEmotion}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-300 ${
                  todayEmotion === item.id
                    ? "bg-[#3BB4C1]/10 ring-2 ring-[#3BB4C1] scale-110"
                    : "hover:bg-gray-100 hover:scale-105"
                }`}
              >
                <span className="text-4xl">{item.emoji}</span>
                <span className="text-sm text-gray-600">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <ClipboardList className="w-6 h-6 text-[#9B8AC4]" />
                <h2 className="text-xl font-bold text-gray-800">Mis Actividades</h2>
              </div>
            </div>
            {actividades.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No tienes actividades asignadas aún</p>
              </div>
            ) : (
              <div className="space-y-4">
                  {actividades.map((act) => (
                    <div
                      key={act.id}
                      onClick={() => act.estado !== "completada" && setActiveActivity(act)}
                      className={`p-4 rounded-xl border border-gray-100 transition-all ${
                        act.estado !== "completada" ? "hover:border-[#3BB4C1]/30 cursor-pointer hover:bg-gray-50" : "opacity-80"
                      }`}
                    >

                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {act.actividad?.titulo}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {act.descripcion_personalizada || act.actividad?.descripcion}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          act.estado === "completada"
                            ? "bg-green-100 text-green-700"
                            : act.estado === "en_progreso"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {act.estado === "completada"
                          ? "Completada"
                          : act.estado === "en_progreso"
                          ? "En progreso"
                          : "Pendiente"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Entrega: {new Date(act.fecha_entrega).toLocaleDateString("es-ES")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-6 card-shadow">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-6 h-6 text-[#3BB4C1]" />
                    <h2 className="text-xl font-bold text-gray-800">Mis Citas</h2>
                  </div>
                  {psicologo && (
                    <button
                      onClick={() => setShowAppointmentModal(true)}
                      className="p-2 bg-[#3BB4C1]/10 text-[#3BB4C1] rounded-xl hover:bg-[#3BB4C1]/20 transition-all flex items-center gap-2 text-sm font-bold"
                    >
                      <Plus className="w-4 h-4" />
                      Nueva Cita
                    </button>
                  )}
                </div>

                {citas.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No tienes citas programadas</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {citas.map((cita) => (
                      <div
                        key={cita.id}
                        className="p-4 rounded-xl border border-gray-100 relative group"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-gray-800">
                              {new Date(cita.fecha + "T" + cita.hora).toLocaleString("es-ES", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </p>
                            <span
                              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md mt-1 inline-block ${
                                cita.estado === "aceptada"
                                  ? "bg-green-100 text-green-700"
                                  : cita.estado === "rechazada"
                                  ? "bg-red-100 text-red-700"
                                  : cita.estado === "reprogramada"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {cita.estado}
                            </span>
                          </div>
                        </div>
                        {cita.observacion_psicologo && (
                          <div className="mt-2 p-2 bg-gray-50 rounded-lg text-xs text-gray-600 flex items-start gap-2">
                            <Info className="w-3.5 h-3.5 text-[#9B8AC4] shrink-0 mt-0.5" />
                            <p>{cita.observacion_psicologo}</p>
                          </div>
                        )}
                        {cita.estado === "reprogramada" && cita.fecha_sugerida && (
                          <div className="mt-2 p-2 bg-blue-50 rounded-lg text-xs text-blue-700 font-medium">
                            Sugerencia: {new Date(cita.fecha_sugerida + "T" + cita.hora_sugerida).toLocaleString("es-ES")}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 card-shadow">
                <div className="flex items-center gap-3 mb-6">
                  <User className="w-6 h-6 text-[#3BB4C1]" />
                  <h2 className="text-xl font-bold text-gray-800">Mi Psicólogo</h2>
                </div>

              {psicologo ? (
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#3BB4C1] to-[#9B8AC4] rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">
                      {psicologo.nombres} {psicologo.apellidos}
                    </h3>
                    <p className="text-[#3BB4C1] text-sm">
                      {psicologo.especialidad || "Psicólogo"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">No tienes psicólogo asignado</p>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 card-shadow">
              <div className="flex items-center gap-3 mb-6">
                <Video className="w-6 h-6 text-[#9B8AC4]" />
                <h2 className="text-xl font-bold text-gray-800">Próximas Sesiones</h2>
              </div>
              {sesiones.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <Video className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No tienes sesiones programadas</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sesiones.map((sesion) => (
                    <div
                      key={sesion.id}
                      className="p-4 rounded-xl bg-gradient-to-r from-[#3BB4C1]/10 to-[#9B8AC4]/10"
                    >
                      <h3 className="font-semibold text-gray-800">{sesion.titulo}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(sesion.fecha_hora).toLocaleString("es-ES", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                      {sesion.enlace_zoom && (
                        <a
                          href={sesion.enlace_zoom}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-[#3BB4C1] text-sm font-medium hover:underline"
                        >
                          <Video className="w-4 h-4" />
                          Unirse a la sesión
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showAppointmentModal && psicologo && (
        <AppointmentModal
          psicologoId={psicologo.id}
          onClose={() => setShowAppointmentModal(false)}
          onSuccess={fetchData}
        />
      )}

      {activeActivity && (
        <ActivityPlayer
          titulo={activeActivity.actividad.titulo}
          descripcion={activeActivity.actividad.descripcion}
          instrucciones={activeActivity.descripcion_personalizada}
          tipo_recurso={activeActivity.actividad.tipo_recurso}
          onClose={() => setActiveActivity(null)}
          onFinish={handleActivityFinish}
        />
      )}
    </div>
  );
}
