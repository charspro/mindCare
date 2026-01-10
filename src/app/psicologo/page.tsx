"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  Brain,
  LogOut,
  Users,
  User,
    Calendar,
    ClipboardList,
    TrendingUp,
    Plus,
    Star,
    X,
    FileText,
    Check,
    AlertCircle,
    Clock,
  } from "lucide-react";

interface Profile {
  id: string;
  nombres: string;
  apellidos: string;
  codigo_generado: string;
}

interface Estudiante {
  id: string;
  nombres: string;
  apellidos: string;
  email: string;
  codigo_generado: string;
  carrera: string;
  nivel_ansiedad_inicial: string;
  test_inicial_completado: boolean;
}

interface Cita {
  id: string;
  estudiante_id: string;
  fecha: string;
  hora: string;
  estado: string;
  observacion_psicologo: string;
  fecha_sugerida: string;
  hora_sugerida: string;
  zoom_url: string;
  estudiante: {
    nombres: string;
    apellidos: string;
  };
}

interface FichaPsicologica {
  id: string;
  estudiante_id: string;
  motivo_consulta: string;
  observaciones_clinicas: string;
  diagnostico: string;
  plan_tratamiento: string;
}


interface Actividad {
  id: string;
  titulo: string;
  descripcion: string;
  tipo: string;
  duracion_minutos: number;
}

interface ActividadAsignada {
  id: string;
  fecha_inicio: string;
  fecha_entrega: string;
  hora_entrega: string;
  estado: string;
  nota: number | null;
  nota_incumplimiento: string | null;
  observacion_clinica: string | null;
  estudiante: {
    nombres: string;
    apellidos: string;
  };
  actividad: {
    titulo: string;
  };
}

interface TestAnsiedad {
  id: string;
  puntaje_total: number;
  nivel_ansiedad: string;
  es_test_inicial: boolean;
  created_at: string;
}

interface RegistroEmocion {
  id: string;
  emocion: string;
  fecha: string;
}

const emojisMap: Record<string, string> = {
  muy_feliz: "😄",
  feliz: "🙂",
  neutral: "😐",
  triste: "😟",
  muy_triste: "😣",
};

const nivelAnsiedadColors: Record<string, string> = {
  bajo: "bg-green-100 text-green-700",
  moderado: "bg-yellow-100 text-yellow-700",
  alto: "bg-orange-100 text-orange-700",
  muy_alto: "bg-red-100 text-red-700",
};

export default function PsicologoDashboard() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [actividadesAsignadas, setActividadesAsignadas] = useState<ActividadAsignada[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"estudiantes" | "actividades" | "asignadas" | "citas">("estudiantes");
    const [selectedEstudiante, setSelectedEstudiante] = useState<Estudiante | null>(null);
    const [citas, setCitas] = useState<Cita[]>([]);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showEvaluateModal, setShowEvaluateModal] = useState(false);
    const [showFichaModal, setShowFichaModal] = useState(false);
    const [showCitaActionModal, setShowCitaActionModal] = useState(false);
    const [selectedCita, setSelectedCita] = useState<Cita | null>(null);
    const [selectedActividadAsignada, setSelectedActividadAsignada] = useState<ActividadAsignada | null>(null);
    const [studentHistory, setStudentHistory] = useState<{
      tests: TestAnsiedad[];
      emociones: RegistroEmocion[];
    } | null>(null);
    const [fichaForm, setFichaForm] = useState<FichaPsicologica>({
      id: "",
      estudiante_id: "",
      motivo_consulta: "",
      observaciones_clinicas: "",
      diagnostico: "",
      plan_tratamiento: "",
    });
    const [citaActionForm, setCitaActionForm] = useState({
      estado: "aceptada",
      observacion: "",
      fecha_sugerida: "",
      hora_sugerida: "",
      zoom_url: "",
      fecha: "",
      hora: "",
    });
    const [showHistoryModal, setShowHistoryModal] = useState(false);

    const [assignForm, setAssignForm] = useState({
      actividad_id: "",
      estudiante_id: "",
      fecha_inicio: "",
      hora_inicio: "",
      fecha_entrega: "",
      hora_entrega: "23:59",
      descripcion_personalizada: "",
    });

    const [evaluateForm, setEvaluateForm] = useState({
      nota: "",
      observacion_clinica: "",
      nota_incumplimiento: "",
    });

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
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }

      const { data: estudiantesData } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "estudiante")
        .eq("psicologo_asignado_id", user.id);

      if (estudiantesData) {
        setEstudiantes(estudiantesData);
      }

      const { data: actividadesData } = await supabase
        .from("actividades")
        .select("*")
        .order("titulo");

      if (actividadesData) {
        setActividades(actividadesData);
      }

      const { data: asignadasData } = await supabase
        .from("actividades_asignadas")
        .select("*, estudiante:estudiante_id(nombres, apellidos), actividad:actividad_id(titulo)")
        .eq("psicologo_id", user.id)
        .order("created_at", { ascending: false });

      if (asignadasData) {
        const now = new Date();
        const updatedData = asignadasData.map((act: ActividadAsignada) => {
          const deadline = new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`);
          if (act.estado === "pendiente" && now > deadline) {
            return { ...act, estado: "vencida" };
          }
          return act;
        });
        setActividadesAsignadas(updatedData);
      }

      const { data: citasData } = await supabase
        .from("citas")
        .select("*, estudiante:estudiante_id(nombres, apellidos)")
        .eq("psicologo_id", user.id)
        .order("fecha", { ascending: false });

      if (citasData) {
        setCitas(citasData);
      }

      setLoading(false);
    };

    useEffect(() => {
      fetchData();
    }, []);


  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  const handleCitaAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCita) return;

    const { error } = await supabase
      .from("citas")
      .update({
        estado: citaActionForm.estado,
        observacion_psicologo: citaActionForm.observacion,
        zoom_url: citaActionForm.zoom_url,
        fecha: (citaActionForm.estado === "aceptada" || citaActionForm.estado === "reprogramada") && citaActionForm.fecha ? citaActionForm.fecha : selectedCita.fecha,
        hora: (citaActionForm.estado === "aceptada" || citaActionForm.estado === "reprogramada") && citaActionForm.hora ? citaActionForm.hora : selectedCita.hora,
        fecha_sugerida: citaActionForm.estado === "reprogramada" ? citaActionForm.fecha_sugerida : null,
        hora_sugerida: citaActionForm.estado === "reprogramada" ? citaActionForm.hora_sugerida : null,
      })
      .eq("id", selectedCita.id);

    if (error) {
      toast.error("Error al actualizar la cita");
      return;
    }

    toast.success("Cita actualizada correctamente");
    setShowCitaActionModal(false);
    fetchData();
  };

  const handleSaveFicha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fichaForm.estudiante_id) return;

    const { error } = await supabase
      .from("fichas_psicologicas")
      .upsert({
        id: fichaForm.id || undefined,
        estudiante_id: fichaForm.estudiante_id,
        psicologo_id: profile?.id,
        motivo_consulta: fichaForm.motivo_consulta,
        observaciones_clinicas: fichaForm.observaciones_clinicas,
        diagnostico: fichaForm.diagnostico,
        plan_tratamiento: fichaForm.plan_tratamiento,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      toast.error("Error al guardar la ficha");
      console.error(error);
      return;
    }

    toast.success("Ficha guardada exitosamente");
    setShowFichaModal(false);
  };

  const openFicha = async (estudiante: Estudiante) => {
    const { data } = await supabase
      .from("fichas_psicologicas")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .single();

    if (data) {
      setFichaForm(data);
    } else {
      setFichaForm({
        id: "",
        estudiante_id: estudiante.id,
        motivo_consulta: "",
        observaciones_clinicas: "",
        diagnostico: "",
        plan_tratamiento: "",
      });
    }
    setSelectedEstudiante(estudiante);
    setShowFichaModal(true);
  };

  const handleAssignActivity = async (e: React.FormEvent) => {
    e.preventDefault();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

const { error } = await supabase.from("actividades_asignadas").insert({
        actividad_id: assignForm.actividad_id,
        estudiante_id: assignForm.estudiante_id,
        psicologo_id: user.id,
        fecha_inicio: assignForm.fecha_inicio,
        hora_inicio: assignForm.hora_inicio || null,
        fecha_entrega: assignForm.fecha_entrega,
        hora_entrega: assignForm.hora_entrega || "23:59:00",
        descripcion_personalizada: assignForm.descripcion_personalizada,
      });

    if (error) {
      toast.error("Error al asignar actividad");
      return;
    }

    toast.success("Actividad asignada exitosamente");
    setShowAssignModal(false);
setAssignForm({
        actividad_id: "",
        estudiante_id: "",
        fecha_inicio: "",
        hora_inicio: "",
        fecha_entrega: "",
        hora_entrega: "23:59",
        descripcion_personalizada: "",
      });

    const { data: asignadasData } = await supabase
      .from("actividades_asignadas")
      .select("*, estudiante:estudiante_id(nombres, apellidos), actividad:actividad_id(titulo)")
      .eq("psicologo_id", user.id)
      .order("created_at", { ascending: false });

    if (asignadasData) {
      setActividadesAsignadas(asignadasData);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedActividadAsignada) return;

    const { error } = await supabase
      .from("actividades_asignadas")
      .update({
        nota: parseFloat(evaluateForm.nota),
        observacion_clinica: evaluateForm.observacion_clinica,
        nota_incumplimiento: evaluateForm.nota_incumplimiento || null,
        estado: "evaluada",
      })
      .eq("id", selectedActividadAsignada.id);

    if (error) {
      toast.error("Error al evaluar actividad");
      return;
    }

    toast.success("Actividad evaluada exitosamente");
    setShowEvaluateModal(false);
    setEvaluateForm({ nota: "", observacion_clinica: "", nota_incumplimiento: "" });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: asignadasData } = await supabase
        .from("actividades_asignadas")
        .select("*, estudiante:estudiante_id(nombres, apellidos), actividad:actividad_id(titulo)")
        .eq("psicologo_id", user.id)
        .order("created_at", { ascending: false });

      if (asignadasData) {
        const now = new Date();
        const updatedData = asignadasData.map((act: ActividadAsignada) => {
          const deadline = new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`);
          if (act.estado === "pendiente" && now > deadline) {
            return { ...act, estado: "vencida" };
          }
          return act;
        });
        setActividadesAsignadas(updatedData);
      }
    }
  };

  const viewStudentHistory = async (estudiante: Estudiante) => {
    setSelectedEstudiante(estudiante);

    const { data: testsData } = await supabase
      .from("test_ansiedad")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .order("created_at", { ascending: false });

    const { data: emocionesData } = await supabase
      .from("registro_emociones")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .order("fecha", { ascending: false })
      .limit(30);

    setStudentHistory({
      tests: testsData || [],
      emociones: emocionesData || [],
    });

    setShowHistoryModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Cargando panel...</div>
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
            <span className="ml-2 px-3 py-1 bg-white/20 rounded-full text-white text-sm">Psicólogo</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-white hidden sm:block">
              <p className="font-semibold">{profile?.nombres} {profile?.apellidos}</p>
              <p className="text-sm text-white/70">{profile?.codigo_generado}</p>
            </div>
            <button onClick={handleLogout} className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
              <LogOut className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#3BB4C1]/10 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-[#3BB4C1]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{estudiantes.length}</p>
                <p className="text-gray-500 text-sm">Estudiantes asignados</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#9B8AC4]/10 rounded-xl flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-[#9B8AC4]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{actividadesAsignadas.filter(a => a.estado === "pendiente").length}</p>
                <p className="text-gray-500 text-sm">Actividades pendientes</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{actividadesAsignadas.filter(a => a.estado === "evaluada").length}</p>
                <p className="text-gray-500 text-sm">Actividades evaluadas</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl card-shadow overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("estudiantes")}
              className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                activeTab === "estudiantes" ? "text-[#3BB4C1] border-b-2 border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Users className="w-5 h-5 inline mr-2" />
              Mis Estudiantes
            </button>
            <button
              onClick={() => setActiveTab("actividades")}
              className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                activeTab === "actividades" ? "text-[#3BB4C1] border-b-2 border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <ClipboardList className="w-5 h-5 inline mr-2" />
              Actividades Disponibles
            </button>
              <button
                onClick={() => setActiveTab("asignadas")}
                className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                  activeTab === "asignadas" ? "text-[#3BB4C1] border-b-2 border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Calendar className="w-5 h-5 inline mr-2" />
                Asignadas
              </button>
              <button
                onClick={() => setActiveTab("citas")}
                className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                  activeTab === "citas" ? "text-[#3BB4C1] border-b-2 border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Clock className="w-5 h-5 inline mr-2" />
                Citas
              </button>
            </div>


          <div className="p-6">
            {activeTab === "estudiantes" && (
              <div>
                {estudiantes.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-16 h-16 mx-auto mb-4 opacity-30" />
                    <p>No tienes estudiantes asignados aún</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {estudiantes.map((est) => (
                      <div key={est.id} className="p-4 rounded-xl border border-gray-100 hover:border-[#3BB4C1]/30 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#3BB4C1] to-[#9B8AC4] rounded-full flex items-center justify-center text-white font-bold">
                              {est.nombres.charAt(0)}{est.apellidos.charAt(0)}
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-800">{est.nombres} {est.apellidos}</h3>
                              <p className="text-sm text-gray-500">{est.codigo_generado} • {est.carrera}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {est.nivel_ansiedad_inicial && (
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${nivelAnsiedadColors[est.nivel_ansiedad_inicial] || "bg-gray-100 text-gray-700"}`}>
                                Ansiedad: {est.nivel_ansiedad_inicial}
                              </span>
                            )}
                              <button
                                onClick={() => viewStudentHistory(est)}
                                className="p-2 bg-[#3BB4C1]/10 rounded-lg hover:bg-[#3BB4C1]/20 transition-colors"
                                title="Ver evolución"
                              >
                                <TrendingUp className="w-5 h-5 text-[#3BB4C1]" />
                              </button>
                              <button
                                onClick={() => openFicha(est)}
                                className="p-2 bg-[#9B8AC4]/10 rounded-lg hover:bg-[#9B8AC4]/20 transition-colors"
                                title="Ficha Psicológica"
                              >
                                <FileText className="w-5 h-5 text-[#9B8AC4]" />
                              </button>
                              <button
                                onClick={() => {
                                  setAssignForm({ ...assignForm, estudiante_id: est.id });
                                  setShowAssignModal(true);
                                }}
                                className="p-2 bg-green-100 rounded-lg hover:bg-green-200 transition-colors"
                                title="Asignar actividad"
                              >
                                <Plus className="w-5 h-5 text-green-600" />
                              </button>

                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "actividades" && (
              <div className="grid md:grid-cols-2 gap-4">
                {actividades.map((act) => (
                  <div key={act.id} className="p-4 rounded-xl border border-gray-100 hover:border-[#3BB4C1]/30 transition-colors">
                    <h3 className="font-bold text-gray-800">{act.titulo}</h3>
                    <p className="text-sm text-gray-500 mt-1">{act.descripcion}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="px-2 py-1 bg-[#3BB4C1]/10 text-[#3BB4C1] rounded text-xs font-medium">{act.tipo}</span>
                      {act.duracion_minutos && (
                        <span className="text-xs text-gray-500">{act.duracion_minutos} min</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

              {activeTab === "asignadas" && (
                <div>
                  <div className="flex justify-end mb-4">
                    <button
                      onClick={() => setShowAssignModal(true)}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Nueva Asignación
                    </button>
                  </div>
                  {actividadesAsignadas.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <ClipboardList className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p>No hay actividades asignadas</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {actividadesAsignadas.map((act) => (
                        <div key={act.id} className="p-4 rounded-xl border border-gray-100">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-bold text-gray-800">{act.actividad?.titulo}</h3>
                              <p className="text-sm text-gray-500">
                                Estudiante: {act.estudiante?.nombres} {act.estudiante?.apellidos}
                              </p>
<p className="text-xs text-gray-400 mt-1">
                                  Entrega: {new Date(act.fecha_entrega).toLocaleDateString("es-ES")} - {act.hora_entrega?.slice(0, 5) || "23:59"}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  act.estado === "evaluada" ? "bg-green-100 text-green-700" :
                                  act.estado === "completada" ? "bg-blue-100 text-blue-700" :
                                  act.estado === "en_progreso" ? "bg-yellow-100 text-yellow-700" :
                                  act.estado === "vencida" ? "bg-red-100 text-red-700" :
                                  "bg-gray-100 text-gray-700"
                                }`}>
                                  {act.estado === "vencida" ? "NO REALIZADA" : act.estado}
                                </span>
                                {act.nota !== null && (
                                  <span className="font-bold text-[#3BB4C1]">{act.nota}/10</span>
                                )}
                                {act.nota_incumplimiento && (
                                  <span className="text-xs text-red-500 italic" title="Nota de incumplimiento">({act.nota_incumplimiento})</span>
                                )}
                                {(act.estado === "completada" || act.estado === "en_progreso" || act.estado === "vencida") && act.estado !== "evaluada" && (
                                  <button
                                    onClick={() => {
                                      setSelectedActividadAsignada(act);
                                      setShowEvaluateModal(true);
                                    }}
                                    className="px-3 py-1 bg-[#3BB4C1] text-white rounded-lg text-sm font-medium hover:bg-[#2A9BA7]"
                                  >
                                    Evaluar
                                  </button>
                                )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "citas" && (
                <div>
                  {citas.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Clock className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p>No hay solicitudes de citas</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {citas.map((cita) => (
                        <div key={cita.id} className="p-4 rounded-xl border border-gray-100 hover:border-[#3BB4C1]/30 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                                <User className="w-6 h-6" />
                              </div>
                              <div>
                                <h3 className="font-bold text-gray-800">{cita.estudiante?.nombres} {cita.estudiante?.apellidos}</h3>
                                <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(cita.fecha).toLocaleDateString("es-ES")}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {cita.hora.slice(0, 5)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${
                                cita.estado === "aceptada" ? "bg-green-100 text-green-700" :
                                cita.estado === "rechazada" ? "bg-red-100 text-red-700" :
                                cita.estado === "reprogramada" ? "bg-blue-100 text-blue-700" :
                                "bg-yellow-100 text-yellow-700"
                              }`}>
                                {cita.estado}
                              </span>
                              {cita.estado === "pendiente" && (
                                <button
                                  onClick={() => {
                                    setSelectedCita(cita);
                                    setCitaActionForm({
                                      estado: "aceptada",
                                      observacion: cita.observacion_psicologo || "",
                                      fecha_sugerida: cita.fecha_sugerida || cita.fecha,
                                      hora_sugerida: cita.hora_sugerida || cita.hora,
                                      zoom_url: cita.zoom_url || "",
                                      fecha: cita.fecha,
                                      hora: cita.hora,
                                    });
                                    setShowCitaActionModal(true);
                                  }}
                                  className="px-4 py-2 bg-[#3BB4C1] text-white rounded-xl text-sm font-bold hover:bg-[#2A9BA7] transition-all"
                                >
                                  Gestionar
                                </button>
                              )}
                              {cita.estado !== "pendiente" && (
                                <button
                                  onClick={() => {
                                    setSelectedCita(cita);
                                    setCitaActionForm({
                                      estado: cita.estado,
                                      observacion: cita.observacion_psicologo || "",
                                      fecha_sugerida: cita.fecha_sugerida || cita.fecha,
                                      hora_sugerida: cita.hora_sugerida || cita.hora,
                                      zoom_url: cita.zoom_url || "",
                                      fecha: cita.fecha,
                                      hora: cita.hora,
                                    });
                                    setShowCitaActionModal(true);
                                  }}
                                  className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                  title="Editar cita"
                                >
                                  <FileText className="w-5 h-5 text-gray-500" />
                                </button>
                              )}
                            </div>
                          </div>
                          {cita.observacion_psicologo && (
                            <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                              <strong>Nota:</strong> {cita.observacion_psicologo}
                              {cita.estado === "reprogramada" && cita.fecha_sugerida && (
                                <p className="text-blue-600 font-medium mt-1">
                                  Sugerido: {new Date(cita.fecha_sugerida).toLocaleDateString("es-ES")} a las {cita.hora_sugerida.slice(0, 5)}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

        </div>
      </main>

        {showAssignModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Asignar Actividad</h2>
                <button onClick={() => setShowAssignModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAssignActivity} className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Estudiante</label>
                  <select
                    className="input-style"
                    value={assignForm.estudiante_id}
                    onChange={(e) => setAssignForm({ ...assignForm, estudiante_id: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar estudiante</option>
                    {estudiantes.map((est) => (
                      <option key={est.id} value={est.id}>{est.nombres} {est.apellidos}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Actividad</label>
                  <select
                    className="input-style"
                    value={assignForm.actividad_id}
                    onChange={(e) => setAssignForm({ ...assignForm, actividad_id: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar actividad</option>
                    {actividades.map((act) => (
                      <option key={act.id} value={act.id}>{act.titulo}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Fecha de inicio</label>
                    <input
                      type="date"
                      className="input-style"
                      value={assignForm.fecha_inicio}
                      onChange={(e) => setAssignForm({ ...assignForm, fecha_inicio: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Hora</label>
                    <input
                      type="time"
                      className="input-style"
                      value={assignForm.hora_inicio}
                      onChange={(e) => setAssignForm({ ...assignForm, hora_inicio: e.target.value })}
                    />
                  </div>
                </div>
<div>
                    <label className="block text-gray-700 font-medium mb-2">Fecha de entrega</label>
                    <input
                      type="date"
                      className="input-style"
                      value={assignForm.fecha_entrega}
                      onChange={(e) => setAssignForm({ ...assignForm, fecha_entrega: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Hora límite de entrega</label>
                    <input
                      type="time"
                      className="input-style"
                      value={assignForm.hora_entrega}
                      onChange={(e) => setAssignForm({ ...assignForm, hora_entrega: e.target.value })}
                      required
                    />
                    <p className="text-xs text-gray-400 mt-1">Después de esta hora la actividad se marcará como no realizada</p>
                  </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Descripción personalizada</label>
                  <textarea
                    className="input-style min-h-[100px]"
                    placeholder="Instrucciones adicionales para el estudiante..."
                    value={assignForm.descripcion_personalizada}
                    onChange={(e) => setAssignForm({ ...assignForm, descripcion_personalizada: e.target.value })}
                  />
                </div>
                <button type="submit" className="w-full btn-primary">
                  Asignar Actividad
                </button>
              </form>
            </div>
          </div>
        )}

        {showCitaActionModal && selectedCita && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Gestionar Cita</h2>
                <button onClick={() => setShowCitaActionModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleCitaAction} className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Decisión</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["aceptada", "rechazada", "reprogramada"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setCitaActionForm({ ...citaActionForm, estado: opt })}
                        className={`py-2 rounded-xl text-sm font-bold capitalize transition-all ${
                          citaActionForm.estado === opt
                            ? "bg-[#3BB4C1] text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {citaActionForm.estado === "reprogramada" && (
                  <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 rounded-2xl">
                    <div>
                      <label className="block text-xs font-bold text-blue-700 mb-1">Sugerir Fecha</label>
                      <input
                        type="date"
                        required
                        className="w-full p-2 rounded-lg border-none text-sm"
                        value={citaActionForm.fecha_sugerida}
                        onChange={(e) => setCitaActionForm({ ...citaActionForm, fecha_sugerida: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-blue-700 mb-1">Sugerir Hora</label>
                      <input
                        type="time"
                        required
                        className="w-full p-2 rounded-lg border-none text-sm"
                        value={citaActionForm.hora_sugerida}
                        onChange={(e) => setCitaActionForm({ ...citaActionForm, hora_sugerida: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {(citaActionForm.estado === "aceptada" || citaActionForm.estado === "reprogramada") && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-2xl">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Fecha de la Cita</label>
                        <input
                          type="date"
                          className="w-full p-2 rounded-lg border-gray-200 text-sm"
                          value={citaActionForm.fecha}
                          onChange={(e) => setCitaActionForm({ ...citaActionForm, fecha: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Hora de la Cita</label>
                        <input
                          type="time"
                          className="w-full p-2 rounded-lg border-gray-200 text-sm"
                          value={citaActionForm.hora}
                          onChange={(e) => setCitaActionForm({ ...citaActionForm, hora: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">URL de Zoom / Sesión</label>
                      <input
                        type="url"
                        placeholder="https://zoom.us/j/..."
                        className="w-full p-2 rounded-lg border-gray-200 text-sm"
                        value={citaActionForm.zoom_url}
                        onChange={(e) => setCitaActionForm({ ...citaActionForm, zoom_url: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    {citaActionForm.estado === "rechazada" ? "Motivo del rechazo" : "Observaciones"}
                  </label>
                  <textarea
                    required={citaActionForm.estado === "rechazada"}
                    className="input-style min-h-[100px]"
                    placeholder="Escribe un mensaje para el estudiante..."
                    value={citaActionForm.observacion}
                    onChange={(e) => setCitaActionForm({ ...citaActionForm, observacion: e.target.value })}
                  />
                </div>

                <button type="submit" className="w-full btn-primary">
                  Confirmar Decisión
                </button>
              </form>
            </div>
          </div>
        )}

        {showFichaModal && selectedEstudiante && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl p-8 w-full max-w-3xl my-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#9B8AC4]/10 rounded-2xl flex items-center justify-center">
                    <FileText className="w-8 h-8 text-[#9B8AC4]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Ficha Psicológica</h2>
                    <p className="text-gray-500">{selectedEstudiante.nombres} {selectedEstudiante.apellidos} • {selectedEstudiante.carrera}</p>
                  </div>
                </div>
                <button onClick={() => setShowFichaModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSaveFicha} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Motivo de Consulta</label>
                    <textarea
                      required
                      className="w-full p-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-[#9B8AC4] outline-none min-h-[100px]"
                      value={fichaForm.motivo_consulta}
                      onChange={(e) => setFichaForm({ ...fichaForm, motivo_consulta: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Diagnóstico Presuntivo</label>
                    <textarea
                      className="w-full p-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-[#9B8AC4] outline-none min-h-[100px]"
                      value={fichaForm.diagnostico}
                      onChange={(e) => setFichaForm({ ...fichaForm, diagnostico: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Observaciones Clínicas</label>
                  <textarea
                    className="w-full p-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-[#9B8AC4] outline-none min-h-[150px]"
                    placeholder="Describe el estado emocional y progreso del estudiante..."
                    value={fichaForm.observaciones_clinicas}
                    onChange={(e) => setFichaForm({ ...fichaForm, observaciones_clinicas: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Plan de Tratamiento</label>
                  <textarea
                    className="w-full p-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-[#9B8AC4] outline-none min-h-[100px]"
                    value={fichaForm.plan_tratamiento}
                    onChange={(e) => setFichaForm({ ...fichaForm, plan_tratamiento: e.target.value })}
                  />
                </div>

                <div className="flex gap-4">
                  <button type="button" onClick={() => setShowFichaModal(false)} className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-[2] py-4 gradient-bg text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
                    <Check className="w-5 h-5" />
                    Guardar Ficha
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


      {showEvaluateModal && selectedActividadAsignada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Evaluar Actividad</h2>
              <button onClick={() => setShowEvaluateModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleEvaluate} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Nota (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  className="input-style"
                  value={evaluateForm.nota}
                  onChange={(e) => setEvaluateForm({ ...evaluateForm, nota: e.target.value })}
                  required
                />
              </div>
<div>
                  <label className="block text-gray-700 font-medium mb-2">Observación Clínica</label>
                  <textarea
                    className="input-style min-h-[120px]"
                    placeholder="Observaciones sobre el desempeño del estudiante..."
                    value={evaluateForm.observacion_clinica}
                    onChange={(e) => setEvaluateForm({ ...evaluateForm, observacion_clinica: e.target.value })}
                  />
                </div>
                {selectedActividadAsignada?.estado === "vencida" && (
                  <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                    <label className="block text-red-700 font-medium mb-2">Nota de Incumplimiento (solo visible para ti y admin)</label>
                    <textarea
                      className="input-style min-h-[80px] border-red-200"
                      placeholder="Razón del incumplimiento, comportamiento observado..."
                      value={evaluateForm.nota_incumplimiento}
                      onChange={(e) => setEvaluateForm({ ...evaluateForm, nota_incumplimiento: e.target.value })}
                    />
                  </div>
                )}
                <button type="submit" className="w-full btn-primary">
                Guardar Evaluación
              </button>
            </form>
          </div>
        </div>
      )}

      {showHistoryModal && selectedEstudiante && studentHistory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Evolución de {selectedEstudiante.nombres} {selectedEstudiante.apellidos}
                </h2>
                <p className="text-sm text-gray-500">{selectedEstudiante.codigo_generado}</p>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#3BB4C1]" />
                  Tests de Ansiedad
                </h3>
                {studentHistory.tests.length === 0 ? (
                  <p className="text-gray-500 text-sm">No hay tests registrados</p>
                ) : (
                  <div className="space-y-3">
                    {studentHistory.tests.map((test) => (
                      <div key={test.id} className="p-3 rounded-lg bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${nivelAnsiedadColors[test.nivel_ansiedad]}`}>
                              {test.nivel_ansiedad}
                            </span>
                            {test.es_test_inicial && (
                              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">Test inicial</span>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-800">{test.puntaje_total}/40</p>
                            <p className="text-xs text-gray-500">
                              {new Date(test.created_at).toLocaleDateString("es-ES")}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#9B8AC4]" />
                  Registro de Emociones (últimos 30 días)
                </h3>
                {studentHistory.emociones.length === 0 ? (
                  <p className="text-gray-500 text-sm">No hay registros de emociones</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {studentHistory.emociones.map((emo) => (
                      <div key={emo.id} className="flex flex-col items-center p-2 rounded-lg bg-gray-50">
                        <span className="text-2xl">{emojisMap[emo.emocion]}</span>
                        <span className="text-xs text-gray-500">{new Date(emo.fecha).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
