"use client";

import { useEffect, useState, useCallback } from "react";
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
  ChevronRight,
  Target,
  Users,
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
  zoom_url: string;
}

interface Actividad {
  id: string;
  fecha_inicio: string;
  fecha_entrega: string;
  hora_entrega: string;
  estado: string;
  descripcion_personalizada: string;
  actividad: {
    titulo: string;
    descripcion: string;
    tipo_recurso: string;
    url_recurso: string;
    instrucciones: string;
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
  { id: "feliz", emoji: "🙂", label: "Feliz" },
  { id: "neutral", emoji: "😐", label: "Neutral" },
  { id: "triste", emoji: "😟", label: "Triste" },
  { id: "muy_triste", emoji: "😣", label: "Muy triste" },
];

const motivationalMessages = [
  "¡Cada día es una nueva oportunidad para crecer!",
  "Recuerda: está bien no estar bien a veces.",
  "Tu bienestar mental es tan importante como tu salud física.",
  "Pequeños pasos llevan a grandes cambios.",
  "Eres más fuerte de lo que crees.",
  "Tómate un momento para respirar profundo.",
  "Celebra tus pequeños logros de hoy.",
  "Tu esfuerzo de hoy construye el éxito de mañana.",
  "Cada paso cuenta, por pequeño que sea.",
  "Confía en ti, tienes todo lo que necesitas.",
  "Hoy es un buen día para ser amable contigo mismo.",
  "Tu progreso importa más que la perfección.",
  "Respira hondo. Lo estás haciendo bien.",
  "Mereces sentirte en paz.",
  "No estás solo/a en este camino.",
  "Tu salud mental es una prioridad, no un lujo.",
  "Permítete descansar cuando lo necesites.",
  "Cada momento difícil te hace más resiliente.",
  "Está bien pedir ayuda cuando la necesitas.",
  "Tu valor no depende de tu productividad.",
  "Hoy puedes empezar de nuevo, siempre.",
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
  const [motivationalMessage, setMotivationalMessage] = useState("");

  const fetchData = useCallback(async () => {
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
      .select("*, actividad:actividad_id(titulo, descripcion, tipo_recurso, url_recurso, instrucciones)")
      .eq("estudiante_id", user.id)
      .order("fecha_entrega", { ascending: true });

if (actividadesData) {
        const now = new Date();
        const processedActividades = actividadesData.map((act: Actividad) => {
          const deadline = new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`);
          if (act.estado === "pendiente" && now > deadline) {
            return { ...act, estado: "vencida" };
          }
          return act;
        });
        setActividades(processedActividades);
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
      .order("fecha_hora", { ascending: true });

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
  }, [supabase, router]);

  useEffect(() => {
    fetchData();
    setMotivationalMessage(motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]);
  }, [fetchData]);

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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 border-4 border-[#3BB4C1] border-t-transparent rounded-full animate-spin"></div>
        <div className="text-[#3BB4C1] text-lg font-medium animate-pulse">Cargando tu espacio...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Navbar con gradiente pastel */}
      <nav className="bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] p-4 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">MindCare</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-white hidden sm:block">
              <p className="font-semibold text-sm leading-none">{profile?.nombres} {profile?.apellidos}</p>
              <p className="text-[11px] text-white/80 mt-1 uppercase tracking-wider">{profile?.codigo_generado}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 bg-white/10 rounded-xl hover:bg-white/20 transition-all text-white"
              title="Cerrar sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Banner de Bienvenida Mejorado */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#3BB4C1] via-[#4CC9D6] to-[#9B8AC4] rounded-[2rem] p-8 md:p-12 text-white shadow-xl shadow-teal-100/50">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-300/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                <span>Mensaje positivo del día</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                ¡Hola, {profile?.nombres}! 👋
              </h1>
              <p className="text-lg md:text-xl text-white/90 font-medium max-w-2xl">
                "{motivationalMessage}"
              </p>
              <div className="flex flex-wrap gap-3 pt-2 justify-center md:justify-start">
                <button 
                  onClick={() => router.push("/estudiante/test-inicial")}
                  className="px-6 py-3 bg-white text-[#3BB4C1] font-bold rounded-2xl hover:bg-teal-50 transition-all shadow-lg flex items-center gap-2"
                >
                  <Target className="w-5 h-5" />
                  Realizar Test de Ansiedad
                </button>
              </div>
            </div>
            <div className="hidden lg:block w-72 h-72 relative">
               <img 
                src="https://illustrations.popsy.co/white/meditating.svg" 
                alt="Meditación" 
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>

        {/* Sección de Estado Emocional - Estilo Mockup */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-teal-50 rounded-lg">
              <Heart className="w-6 h-6 text-[#3BB4C1]" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">¿Cómo te sientes hoy?</h2>
          </div>
          
          <div className="grid grid-cols-3 md:flex md:justify-between items-end gap-4 max-w-4xl mx-auto">
            {emojis.map((item) => (
              <button
                key={item.id}
                onClick={() => handleEmotionSelect(item.id)}
                disabled={savingEmotion}
                className={`flex flex-col items-center gap-3 p-4 transition-all duration-300 group relative ${
                  todayEmotion === item.id
                    ? "scale-110"
                    : "hover:scale-105"
                }`}
              >
                {todayEmotion === item.id && (
                  <div className="absolute inset-0 border-2 border-[#3BB4C1] rounded-[2rem] -m-2 bg-teal-50/30 z-0"></div>
                )}
                <span className={`text-5xl md:text-6xl z-10 filter transition-transform ${todayEmotion === item.id ? "" : "grayscale-[0.3] group-hover:grayscale-0"}`}>
                  {item.emoji}
                </span>
                <span className={`text-sm font-bold z-10 ${todayEmotion === item.id ? "text-[#3BB4C1]" : "text-slate-400 group-hover:text-slate-600"}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Columna Izquierda: Actividades */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <ClipboardList className="w-6 h-6 text-[#9B8AC4]" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Mis Actividades</h2>
              </div>
            </div>

            {actividades.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-slate-400">
                <img 
                  src="https://illustrations.popsy.co/white/task-list.svg" 
                  alt="No actividades" 
                  className="w-48 h-48 opacity-50 mb-4"
                />
                <p className="text-lg font-medium">No tienes actividades asignadas</p>
              </div>
            ) : (
<div className="space-y-4">
                  {actividades.map((act) => {
                    const isVencida = act.estado === "vencida";
                    const isCompletada = act.estado === "completada";
                    const canInteract = !isCompletada && !isVencida;
                    
                    return (
                    <div
                      key={act.id}
                      onClick={() => canInteract && setActiveActivity(act)}
                      className={`group p-6 rounded-2xl border-2 transition-all duration-300 flex items-center justify-between gap-4 ${
                        isVencida
                          ? "border-red-200 bg-red-50/50 cursor-not-allowed"
                          : isCompletada
                          ? "border-slate-50 opacity-60 bg-slate-50/50"
                          : "border-slate-50 hover:border-teal-100 hover:bg-teal-50/30 cursor-pointer"
                      }`}
                    >
                      <div className="flex-1">
                        <h3 className={`text-lg font-bold transition-colors ${
                          isVencida ? "text-red-700" : "text-slate-800 group-hover:text-[#3BB4C1]"
                        }`}>
                          {act.actividad?.titulo}
                        </h3>
                        <p className={`text-sm font-medium mt-1 ${isVencida ? "text-red-500" : "text-slate-500"}`}>
                          {act.actividad?.descripcion}
                        </p>
                        <div className={`flex items-center gap-2 mt-4 text-xs font-bold uppercase tracking-wider ${
                          isVencida ? "text-red-400" : "text-slate-400"
                        }`}>
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Entrega: {new Date(act.fecha_entrega).toLocaleDateString("es-ES")} - {act.hora_entrega?.slice(0, 5) || "23:59"}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase ${
                          act.estado === "completada"
                            ? "bg-green-100 text-green-600"
                            : act.estado === "en_progreso"
                            ? "bg-amber-100 text-amber-600"
                            : isVencida
                            ? "bg-red-100 text-red-600"
                            : "bg-slate-100 text-slate-500"
                        }`}>
                          {isVencida ? "NO REALIZADA" : act.estado.replace("_", " ")}
                        </span>
                        {canInteract && (
                          <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center group-hover:bg-[#3BB4C1] group-hover:border-[#3BB4C1] group-hover:text-white transition-all shadow-sm">
                            <ChevronRight className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Columna Derecha: Psicólogo y Sesiones */}
          <div className="space-y-8">
            {/* Mi Psicólogo */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-sky-50 rounded-lg">
                  <User className="w-6 h-6 text-[#3BB4C1]" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Mi Psicólogo</h2>
              </div>

              {psicologo ? (
                <div className="flex items-center gap-6 p-4 rounded-2xl bg-sky-50/30 border border-sky-100">
                  <div className="w-20 h-20 rounded-2xl bg-[#3BB4C1] flex items-center justify-center shadow-lg shadow-teal-200/50 overflow-hidden">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${psicologo.nombres}`} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight">
                      {psicologo.nombres} {psicologo.apellidos}
                    </h3>
                    <p className="text-[#3BB4C1] font-bold text-sm mt-1">
                      {psicologo.especialidad || "Psicología Clínica"}
                    </p>
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => setShowAppointmentModal(true)}
                        className="px-4 py-2 bg-white border border-teal-100 text-[#3BB4C1] text-xs font-bold rounded-xl hover:bg-teal-50 transition-all shadow-sm flex items-center gap-2"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        Solicitar Cita
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500 font-medium">No tienes un psicólogo asignado aún.</p>
                  <button className="mt-3 text-[#3BB4C1] font-bold text-sm hover:underline">Solicitar asignación</button>
                </div>
              )}
            </div>

            {/* Próximas Sesiones */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Video className="w-6 h-6 text-[#9B8AC4]" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Próximas Sesiones</h2>
              </div>

              {sesiones.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <Video className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-sm font-medium">No tienes sesiones programadas</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sesiones.map((sesion) => (
                    <div
                      key={sesion.id}
                      className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/50 to-teal-50/50 border border-slate-100 flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-bold text-slate-800">{sesion.titulo}</h3>
                        <div className="flex items-center gap-3 mt-2 text-slate-500 text-sm font-medium">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-[#9B8AC4]" />
                            {new Date(sesion.fecha_hora).toLocaleDateString("es-ES")}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-[#9B8AC4]" />
                            {new Date(sesion.fecha_hora).toLocaleTimeString("es-ES", { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      <a
                        href={sesion.enlace_zoom}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-white text-[#3BB4C1] rounded-xl hover:bg-[#3BB4C1] hover:text-white transition-all shadow-sm border border-teal-50"
                        title="Unirse a la sesión"
                      >
                        <Video className="w-6 h-6" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Estado de Citas Solicitadas */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Calendar className="w-6 h-6 text-amber-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Estado de Citas</h2>
              </div>
              
              {citas.length === 0 ? (
                <p className="text-center py-4 text-slate-400 text-sm italic">No has solicitado citas aún.</p>
              ) : (
                <div className="space-y-3">
                  {citas.map((cita) => (
                    <div key={cita.id} className="p-4 rounded-2xl border border-slate-50 bg-slate-50/30">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 text-sm">
                          {new Date(cita.fecha).toLocaleDateString()} - {cita.hora.slice(0, 5)}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${
                          cita.estado === "aceptada" ? "bg-green-100 text-green-700" :
                          cita.estado === "rechazada" ? "bg-red-100 text-red-700" :
                          cita.estado === "reprogramada" ? "bg-blue-100 text-blue-700" :
                          "bg-amber-100 text-amber-700"
                        }`}>
                          {cita.estado}
                        </span>
                      </div>
                        {cita.observacion_psicologo && (
                          <p className="mt-2 text-xs text-slate-500 italic">"{cita.observacion_psicologo}"</p>
                        )}
                        {cita.estado === "aceptada" && cita.zoom_url && (
                          <div className="mt-3 flex items-center justify-between p-2 bg-teal-50 rounded-xl border border-teal-100">
                            <span className="text-[10px] font-bold text-[#3BB4C1] uppercase">Link de Sesión</span>
                            <a 
                              href={cita.zoom_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-[#3BB4C1] text-white text-[10px] font-bold rounded-lg hover:bg-[#2A9BA7] transition-all flex items-center gap-1"
                            >
                              <Video className="w-3 h-3" />
                              Unirse a Zoom
                            </a>
                          </div>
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
          instrucciones={activeActivity.actividad.instrucciones || activeActivity.descripcion_personalizada}
          tipo_recurso={activeActivity.actividad.tipo_recurso}
          url_recurso={activeActivity.actividad.url_recurso}
          onClose={() => setActiveActivity(null)}
          onFinish={handleActivityFinish}
        />
      )}
    </div>
  );
}
