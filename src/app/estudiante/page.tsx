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
  FileText,
  X,
} from "lucide-react";
import { AppointmentModal } from "@/components/AppointmentModal";
import { ActivityPlayer } from "@/components/ActivityPlayer";
import ActivityRenderer from "@/components/ActivityRenderer";
import NotificationsBell from "@/components/NotificationsBell";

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

interface Estudio {
  id: string;
  titulo: string;
  institucion: string;
  fecha_obtencion: string;
  archivo_url: string | null;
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
  permitir_retrasada: boolean;
  requiere_archivo: boolean;
  tipos_archivo: string;
  permitir_multiples_archivos: boolean;
    actividad: {
      titulo: string;
      descripcion: string;
      tipo_recurso: string;
      url_recurso: string;
      instrucciones: string;
    };

}

interface PruebaAsignada {
  id: string;
  titulo: string;
  preguntas: any[];
  fecha_inicio: string;
  fecha_fin: string;
  completada: boolean;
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
  "Tu progreso importa más que la perfección.",
  "Respira hondo. Lo estás haciendo bien.",
  "Mereces sentirte en paz.",
  "No estás solo/a en este camino.",
  "Tu salud mental es una prioridad, no un lujo.",
  "Permítete descansar cuando lo necesites.",
  "Está bien pedir ayuda cuando la necesitas.",
  "Hoy puedes empezar de nuevo, siempre.",
];

export default function EstudianteDashboard() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [psicologo, setPsicologo] = useState<Psicologo | null>(null);
  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [filtroActividades, setFiltroActividades] = useState<"todas" | "pendiente" | "realizadas">("todas");
  const [pruebas, setPruebas] = useState<PruebaAsignada[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [todayEmotion, setTodayEmotion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingEmotion, setSavingEmotion] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [activeActivity, setActiveActivity] = useState<Actividad | null>(null);
  const [activePrueba, setActivePrueba] = useState<PruebaAsignada | null>(null);
  const [motivationalMessage, setMotivationalMessage] = useState("");
  const [emotionSectionMessage, setEmotionSectionMessage] = useState("");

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

        if (profileData.psicologo) {
          const { data: estudiosData } = await supabase
            .from("estudios_psicologo")
            .select("*")
            .eq("psicologo_id", profileData.psicologo.id)
            .order("created_at", { ascending: false });
          
          if (estudiosData) {
            setEstudios(estudiosData);
          }
        }
      }


    // Tareas
    const { data: actividadesData } = await supabase
      .from("actividades_asignadas")
      .select("*, actividad:actividad_id(titulo, descripcion, tipo, tipo_recurso, url_recurso, instrucciones)")
      .eq("estudiante_id", user.id)
      .order("fecha_entrega", { ascending: true });

    if (actividadesData) {
      const now = new Date();
      const processedActividades = actividadesData.map((act: Actividad) => {
        const deadline = new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`);
        if (act.estado === "pendiente" && now > deadline) {
          return { ...act, estado: act.permitir_retrasada ? "pendiente" : "vencida" };
        }
        return act;
      });
      setActividades(processedActividades);
    }

    // Pruebas
    const { data: pruebasData } = await supabase
      .from("pruebas_asignadas")
      .select("*")
      .eq("estudiante_id", user.id)
      .eq("completada", false)
      .order("fecha_fin", { ascending: true });
    
    if (pruebasData) {
      setPruebas(pruebasData);
    }

    // Citas
    const { data: citasData } = await supabase
      .from("citas")
      .select("*")
      .eq("estudiante_id", user.id)
      .order("fecha", { ascending: false })
      .limit(5);

    if (citasData) {
      setCitas(citasData);
    }

    // Emoción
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
    const heroMsg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    setMotivationalMessage(heroMsg);
    
    // Buscar uno diferente para la sección de emoción
    let sectionMsg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    if (motivationalMessages.length > 1) {
      while (sectionMsg === heroMsg) {
        sectionMsg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
      }
    }
    setEmotionSectionMessage(sectionMsg);
  }, [fetchData]);

  const handleEmotionSelect = async (emotionId: string) => {
    setSavingEmotion(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const { data: existing } = await supabase.from("registro_emociones").select("id").eq("estudiante_id", user.id).eq("fecha", today).single();
    if (existing) {
      await supabase.from("registro_emociones").update({ emocion: emotionId }).eq("id", existing.id);
    } else {
      await supabase.from("registro_emociones").insert({ estudiante_id: user.id, emocion: emotionId, fecha: today });
    }
    setTodayEmotion(emotionId);
    
    // Si no había mensaje asignado aún para esta sección, asignar uno ahora
    if (!emotionSectionMessage) {
      setEmotionSectionMessage(motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]);
    }
    
    setSavingEmotion(false);
    toast.success("¡Emoción registrada!");
  };

  const handleActivityFinish = async (puntaje: number, archivos?: string[]) => {
    if (!activeActivity) return;
    const { error } = await supabase
      .from("actividades_asignadas")
      .update({ 
        estado: "completada", 
        puntaje: puntaje, 
        fecha_completada: new Date().toISOString(),
        archivos_subidos: archivos || []
      })
      .eq("id", activeActivity.id);
    
    if (error) toast.error("Error al guardar");
    else { 
      toast.success("¡Actividad completada!"); 
      setActiveActivity(null); 
      fetchData(); 
    }
  };

  const handleCancelCita = async (citaId: string) => {
    const { error } = await supabase.from("citas").update({ estado: "cancelada" }).eq("id", citaId);
    if (error) toast.error("Error al cancelar");
    else { toast.success("Cita cancelada"); fetchData(); }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-4 border-[#3BB4C1] border-t-transparent rounded-full animate-spin"></div>
      <div className="text-[#3BB4C1] text-lg font-medium animate-pulse">Cargando tu espacio...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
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
            <NotificationsBell userId={profile?.id} />
            <button onClick={handleLogout} className="p-2.5 bg-white/10 rounded-xl hover:bg-white/20 transition-all text-white">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#3BB4C1] via-[#4CC9D6] to-[#9B8AC4] rounded-[2rem] p-8 md:p-12 text-white shadow-xl shadow-teal-100/50">
          <div className="relative z-10 space-y-4">
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">¡Hola, {profile?.nombres}! 👋</h1>
            <p className="text-lg md:text-xl text-white/90 font-medium max-w-2xl">"{motivationalMessage}"</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm min-h-[200px] flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
            <Heart className="w-6 h-6 text-[#3BB4C1]" /> {todayEmotion ? "Tu frase del día" : "¿Cómo te sientes hoy?"}
          </h2>
          {todayEmotion ? (
            <div className="text-center py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <p className="text-2xl md:text-3xl font-medium text-[#3BB4C1] italic italic">
                "{emotionSectionMessage}"
              </p>
              <div className="mt-6 flex justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#3BB4C1]/20"></div>
                <div className="w-2 h-2 rounded-full bg-[#3BB4C1]/40"></div>
                <div className="w-2 h-2 rounded-full bg-[#3BB4C1]/60"></div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 md:flex md:justify-between items-end gap-4 max-w-4xl mx-auto">
              {emojis.map((item) => (
                <button 
                  key={item.id} 
                  onClick={() => handleEmotionSelect(item.id)} 
                  disabled={savingEmotion} 
                  className="flex flex-col items-center gap-3 p-4 transition-all duration-300 relative hover:scale-110 group"
                >
                  <span className="text-5xl md:text-6xl z-10 filter grayscale group-hover:grayscale-0 transition-all duration-500">
                    {item.emoji}
                  </span>
                  <span className="text-sm font-bold z-10 text-slate-400 group-hover:text-[#3BB4C1] transition-colors">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                  <ClipboardList className="w-6 h-6 text-[#9B8AC4]" /> Mis Actividades
                </h2>
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setFiltroActividades("todas")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase transition-all ${
                      filtroActividades === "todas"
                        ? "bg-[#3BB4C1] text-white shadow-lg shadow-[#3BB4C1]/30"
                        : "text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    Todas
                  </button>
                  <button
                    onClick={() => setFiltroActividades("pendiente")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase transition-all ${
                      filtroActividades === "pendiente"
                        ? "bg-yellow-500 text-white shadow-lg shadow-yellow-500/30"
                        : "text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    Pendientes
                  </button>
                  <button
                    onClick={() => setFiltroActividades("realizadas")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase transition-all ${
                      filtroActividades === "realizadas"
                        ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
                        : "text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    Realizadas
                  </button>
                </div>
              </div>
              <div className="space-y-4">
                {actividades
                  .filter((act) => {
                    if (filtroActividades === "pendiente") {
                      return act.estado === "pendiente" || act.estado === "vencida";
                    }
                    if (filtroActividades === "realizadas") {
                      return act.estado === "completada";
                    }
                    return true;
                  })
                  .map((act) => {
                    const isGame = act.actividad?.tipo === "juego_respiracion" || act.actividad?.tipo === "juego_clasificacion";
                    return (
                      <div key={act.id} onClick={() => act.estado === "pendiente" && (isGame ? router.push(`/estudiante/actividades/${act.id}`) : setActiveActivity(act))} className={`group p-6 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${act.estado === "vencida" ? "border-red-100 bg-red-50/50 cursor-not-allowed" : act.estado === "completada" ? "opacity-60 bg-slate-50 border-transparent" : "border-slate-50 hover:border-teal-100 cursor-pointer"}`}>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className={`text-lg font-bold ${act.estado === "vencida" ? "text-red-700" : "text-slate-800"}`}>{act.actividad?.titulo}</h3>
                            {act.estado === "pendiente" && new Date() > new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`) && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded text-[10px] font-black uppercase">Atrasada</span>
                            )}
                          </div>
                          <p className="text-sm text-slate-500">{act.actividad?.descripcion}</p>
                          <div className="flex items-center gap-2 mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Vence: {act.fecha_entrega} {act.hora_entrega?.slice(0, 5)}</span>
                          </div>
                        </div>
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${act.estado === "completada" ? "bg-green-100 text-green-600" : act.estado === "vencida" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                          {act.estado === "vencida" ? "NO REALIZADA" : act.estado}
                        </span>
                      </div>
                    );
                  })}
                {actividades.filter((act) => {
                  if (filtroActividades === "pendiente") {
                    return act.estado === "pendiente" || act.estado === "vencida";
                  }
                  if (filtroActividades === "realizadas") {
                    return act.estado === "completada";
                  }
                  return true;
                }).length === 0 && (
                  <div className="text-center py-8 text-slate-400 italic">
                    {filtroActividades === "pendiente" && "No hay actividades pendientes. ¡Vaya, lo completaste todo!"}
                    {filtroActividades === "realizadas" && "Aún no has completado actividades."}
                    {filtroActividades === "todas" && "No hay actividades asignadas."}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                <FileText className="w-6 h-6 text-blue-500" /> Pruebas Evaluativas
              </h2>
              {pruebas.length === 0 ? <p className="text-center text-gray-400 italic">No hay pruebas pendientes</p> : (
                <div className="space-y-4">
                  {pruebas.map(p => {
                    const now = new Date();
                    const start = new Date(p.fecha_inicio);
                    const end = new Date(p.fecha_fin);
                    const active = now >= start && now <= end;
                    const overdue = now > end;
                    const canStart = active || (overdue && p.permitir_retrasada);
                    
                    if (overdue && !p.permitir_retrasada) return null;

                    return (
                      <div key={p.id} className={`p-4 rounded-2xl border-2 ${active ? "border-blue-100 bg-blue-50/30 cursor-pointer hover:border-blue-300" : overdue ? "border-red-100 bg-red-50/30" : "border-gray-100 bg-gray-50 opacity-60"}`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-bold text-gray-800">{p.titulo}</h3>
                            <p className="text-xs text-gray-500">Disponible hasta: {end.toLocaleString()}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            {overdue && p.permitir_retrasada && <span className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-[10px] font-black uppercase">Atrasada</span>}
                            {canStart && (
                              <button 
                                onClick={() => router.push(`/estudiante/pruebas/${p.id}`)}
                                className={`px-4 py-2 ${active ? "bg-blue-500 hover:bg-blue-600" : "bg-slate-500 hover:bg-slate-600"} text-white rounded-xl text-sm font-bold transition-colors`}
                              >
                                Empezar
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                <User className="w-6 h-6 text-[#3BB4C1]" /> Mi Psicólogo
              </h2>
              {psicologo && (
                  <div className="flex flex-col gap-6 p-6 rounded-3xl bg-sky-50/30 border border-sky-100">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 rounded-2xl bg-[#3BB4C1] flex items-center justify-center shadow-lg overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${psicologo.nombres}`} alt="Avatar" className="w-full h-full" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-800">{psicologo.nombres} {psicologo.apellidos}</h3>
                        <p className="text-[#3BB4C1] font-bold text-sm">{psicologo.especialidad}</p>
                        <button onClick={() => setShowAppointmentModal(true)} className="mt-4 px-4 py-2 bg-white border border-teal-100 text-[#3BB4C1] text-xs font-bold rounded-xl hover:bg-teal-50 transition-all shadow-sm">Solicitar Cita</button>
                      </div>
                    </div>

                    {estudios.length > 0 && (
                      <div className="pt-4 border-t border-sky-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Formación y Títulos</p>
                        <div className="space-y-3">
                          {estudios.map((est) => (
                            <div key={est.id} className="flex items-start gap-3 group">
                              <div className="mt-1 w-2 h-2 rounded-full bg-[#3BB4C1]"></div>
                              <div>
                                <p className="text-sm font-bold text-slate-700 leading-tight">{est.titulo}</p>
                                <p className="text-[11px] text-slate-500">{est.institucion} ({est.fecha_obtencion.split("-")[0]})</p>
                                {est.archivo_url && (
                                  <a 
                                    href={est.archivo_url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-[10px] text-[#3BB4C1] font-black uppercase hover:underline inline-block mt-1"
                                  >
                                    Ver Certificado
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

              )}
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <Calendar className="w-6 h-6 text-amber-500" /> Próximas Sesiones
              </h2>
              <div className="space-y-4">
                {citas.map((cita) => (
                  <div key={cita.id} className="p-4 rounded-2xl border border-slate-50 bg-slate-50/30">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{new Date(cita.fecha).toLocaleDateString()} - {cita.hora.slice(0, 5)}</span>
                        <span className={`text-[10px] font-black uppercase mt-1 ${cita.estado === "aceptada" ? "text-green-600" : cita.estado === "rechazada" ? "text-red-600" : "text-amber-600"}`}>{cita.estado}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {cita.estado === "aceptada" && cita.zoom_url && (
                          <a href={cita.zoom_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-[#3BB4C1] text-white rounded-lg hover:bg-[#2A9BA7]"><Video className="w-4 h-4" /></a>
                        )}
                        {cita.estado === "pendiente" && (
                          <button onClick={() => handleCancelCita(cita.id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"><X className="w-4 h-4" /></button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {showAppointmentModal && psicologo && <AppointmentModal psicologoId={psicologo.id} onClose={() => setShowAppointmentModal(false)} onSuccess={fetchData} />}
      {activeActivity && (
        (activeActivity.actividad?.tipo === "juego_respiracion" || activeActivity.actividad?.tipo === "juego_clasificacion") ? (
          <ActivityRenderer actividad={activeActivity.actividad} asignacion={activeActivity} />
        ) : (
          <ActivityPlayer
            titulo={activeActivity.actividad.titulo}
            descripcion={activeActivity.actividad.descripcion}
            instrucciones={activeActivity.actividad.instrucciones || activeActivity.descripcion_personalizada}
            tipo_recurso={activeActivity.actividad.tipo_recurso}
            url_recurso={activeActivity.actividad.url_recurso}
            requiere_archivo={activeActivity.requiere_archivo}
            tipos_archivo={activeActivity.tipos_archivo}
            permitir_multiples_archivos={activeActivity.permitir_multiples_archivos}
            onClose={() => setActiveActivity(null)}
            onFinish={handleActivityFinish}
          />
        )
      )}
    </div>
  );
}
