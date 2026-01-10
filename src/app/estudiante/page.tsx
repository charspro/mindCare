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
  { id: "muy_feliz", emoji: "😄", label: "Muy feliz" },
  { id: "feliz", emoji: "😊", label: "Feliz" },
  { id: "neutral", emoji: "😐", label: "Neutral" },
  { id: "triste", emoji: "😟", label: "Triste" },
  { id: "muy_triste", emoji: "😣", label: "Muy triste" },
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
      .order("fecha_entrega", { ascending: true });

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

  useEffect(() => {
    fetchData();
  }, []);

  const handleEmotionSelect = async (emotionId: string) => {
    setSavingEmotion(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const today = new Date().toISOString().split("T")[0];
    const { data: existing } = await supabase
      .from("registro_emociones")
      .select("id")
      .eq("estudiante_id", user.id)
      .eq("fecha", today)
      .single();

    if (existing) {
      await supabase.from("registro_emociones").update({ emocion: emotionId }).eq("id", existing.id);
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-[#3BB4C1] text-xl animate-pulse font-bold flex items-center gap-2">
          <Brain className="w-8 h-8 animate-bounce" />
          Cargando tu espacio...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header / Nav */}
      <nav className="bg-white border-b border-gray-100 p-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#3BB4C1]/10 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-[#3BB4C1]" />
            </div>
            <span className="text-xl font-bold text-gray-800 tracking-tight">MindCare</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="font-bold text-gray-800">{profile?.nombres} {profile?.apellidos}</p>
              <p className="text-xs text-gray-400 font-medium">{profile?.codigo_generado}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-10">
        {/* Welcome Section */}
        <div className="bg-gradient-to-br from-[#3BB4C1] to-[#9B8AC4] rounded-[2.5rem] p-10 mb-10 text-white relative overflow-hidden shadow-xl shadow-[#3BB4C1]/10">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-6 h-6 text-yellow-200" />
              <span className="text-white/90 text-sm font-bold uppercase tracking-widest">Tu espacio personal</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              ¡Hola, {profile?.nombres}! <br />
              <span className="text-white/80 text-2xl font-medium italic">¿Qué tal tu día hoy?</span>
            </h1>
            <p className="text-white/90 text-lg">
              Recuerda que cada pequeño paso cuenta en tu camino hacia el bienestar.
            </p>
          </div>
        </div>

        {/* Emotion Section - Exactly as in screenshot */}
        <div className="bg-white rounded-[2rem] p-10 mb-10 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-8">
            <Heart className="w-6 h-6 text-[#3BB4C1]" />
            <h2 className="text-2xl font-bold text-gray-800">¿Cómo te sientes hoy?</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {emojis.map((item) => (
              <button
                key={item.id}
                onClick={() => handleEmotionSelect(item.id)}
                disabled={savingEmotion}
                className={`flex flex-col items-center gap-4 p-6 rounded-3xl transition-all duration-500 group ${
                  todayEmotion === item.id
                    ? "bg-white border-2 border-[#3BB4C1] shadow-lg shadow-[#3BB4C1]/10 scale-105"
                    : "bg-gray-50 border-2 border-transparent hover:bg-white hover:border-gray-200 hover:scale-105"
                }`}
              >
                <span className="text-5xl transform group-hover:scale-110 transition-transform">{item.emoji}</span>
                <span className={`text-sm font-bold ${todayEmotion === item.id ? "text-[#3BB4C1]" : "text-gray-400"}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Activities List - Column 1 & 2 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-[2rem] p-10 h-full shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-7 h-7 text-[#9B8AC4]" />
                  <h2 className="text-2xl font-bold text-gray-800">Mis Actividades</h2>
                </div>
              </div>

              {actividades.length === 0 ? (
                <div className="text-center py-20 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-100">
                  <ClipboardList className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                  <p className="text-gray-400 font-medium">No tienes actividades asignadas por ahora.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {actividades.map((act) => (
                    <div
                      key={act.id}
                      onClick={() => act.estado !== "completada" && setActiveActivity(act)}
                      className={`p-6 rounded-3xl border-2 transition-all group ${
                        act.estado !== "completada" 
                          ? "border-gray-50 bg-gray-50/30 hover:border-[#3BB4C1]/20 hover:bg-white hover:shadow-xl hover:shadow-[#3BB4C1]/5 cursor-pointer" 
                          : "border-green-50 bg-green-50/20 opacity-70"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="max-w-[70%]">
                          <h3 className="text-xl font-bold text-gray-800 group-hover:text-[#3BB4C1] transition-colors">
                            {act.actividad?.titulo}
                          </h3>
                          <p className="text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                            {act.descripcion_personalizada || act.actividad?.descripcion}
                          </p>
                        </div>
                        <span
                          className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            act.estado === "completada"
                              ? "bg-green-100 text-green-700"
                              : "bg-[#3BB4C1]/10 text-[#3BB4C1]"
                          }`}
                        >
                          {act.estado === "completada" ? "Completada" : "Pendiente"}
                        </span>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-400 font-medium">
                        <span className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Entrega: {new Date(act.fecha_entrega).toLocaleDateString("es-ES")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-10">
            {/* Psicologo Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-8">
                <User className="w-6 h-6 text-[#3BB4C1]" />
                <h2 className="text-xl font-bold text-gray-800">Mi Psicólogo</h2>
              </div>
              {psicologo ? (
                <div className="flex items-center gap-5 p-4 bg-[#3BB4C1]/5 rounded-3xl border border-[#3BB4C1]/10">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#3BB4C1] to-[#9B8AC4] rounded-2xl flex items-center justify-center shadow-lg shadow-[#3BB4C1]/20">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">
                      {psicologo.nombres} {psicologo.apellidos}
                    </h3>
                    <p className="text-[#3BB4C1] text-sm font-semibold">
                      {psicologo.especialidad || "Psicología Clínica"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center bg-gray-50 rounded-3xl border border-gray-100">
                  <p className="text-gray-400 text-sm font-medium italic">Esperando asignación...</p>
                </div>
              )}
            </div>

            {/* Citas / Sesiones Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <Video className="w-6 h-6 text-[#9B8AC4]" />
                  <h2 className="text-xl font-bold text-gray-800">Próximas Sesiones</h2>
                </div>
                {psicologo && (
                  <button
                    onClick={() => setShowAppointmentModal(true)}
                    className="p-2.5 bg-gray-50 text-[#3BB4C1] rounded-2xl hover:bg-[#3BB4C1] hover:text-white transition-all shadow-sm group"
                  >
                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                  </button>
                )}
              </div>

              {sesiones.length === 0 && citas.filter(c => c.estado === 'aceptada').length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-3xl border border-gray-50">
                  <Video className="w-12 h-12 mx-auto mb-4 text-gray-200" />
                  <p className="text-gray-400 text-sm font-medium">No tienes sesiones programadas.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Prioritize Zoom sessions */}
                  {sesiones.map((sesion) => (
                    <div
                      key={sesion.id}
                      className="p-5 rounded-3xl bg-gradient-to-br from-[#3BB4C1]/10 to-[#9B8AC4]/10 border border-white relative overflow-hidden group"
                    >
                      <div className="relative z-10">
                        <h3 className="font-bold text-gray-800 mb-1">{sesion.titulo}</h3>
                        <p className="text-sm text-gray-500 font-medium">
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
                            className="mt-4 flex items-center justify-center gap-2 w-full py-3 bg-white text-[#3BB4C1] rounded-2xl text-sm font-bold shadow-sm hover:shadow-md transition-all"
                          >
                            <Video className="w-4 h-4" />
                            Unirse ahora
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {/* Show accepted appointments if no zoom sessions */}
                  {sesiones.length === 0 && citas.filter(c => c.estado === 'aceptada').map(cita => (
                    <div key={cita.id} className="p-5 rounded-3xl bg-gray-50 border border-gray-100">
                      <div className="flex items-center gap-3 mb-2 text-green-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Cita Confirmada</span>
                      </div>
                      <p className="font-bold text-gray-800">
                        {new Date(cita.fecha + "T" + cita.hora).toLocaleString("es-ES", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Status for pending/reprogrammed appointments */}
              {citas.filter(c => c.estado !== 'aceptada').length > 0 && (
                <div className="mt-8 pt-8 border-t border-gray-50 space-y-4">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">Estado de solicitudes</h4>
                  {citas.filter(c => c.estado !== 'aceptada').map(cita => (
                    <div key={cita.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 border border-gray-50">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-bold text-gray-700">
                          {new Date(cita.fecha).toLocaleDateString("es-ES")}
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase">{cita.hora.slice(0,5)}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                        cita.estado === "reprogramada" ? "bg-blue-100 text-blue-700" :
                        cita.estado === "rechazada" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {cita.estado}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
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
