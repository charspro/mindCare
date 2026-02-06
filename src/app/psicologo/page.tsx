"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Brain,
  LogOut,
  Users,
  User,
  Calendar,
  ClipboardList,
  TrendingUp,
  Plus,
    Trash2,
    Star,
    X,
    FileText,
  Check,
  AlertCircle,
  Clock,
  History,
} from "lucide-react";
import { PsicologoPanels } from "@/components/PsicologoPanels";
import { PsicologoCalendar } from "@/components/PsicologoCalendar";
import { StudentDetailPanel } from "@/components/StudentDetailPanel";
import { EnhancedAppointmentModal } from "@/components/EnhancedAppointmentModal";
import NotificationsBell from "@/components/NotificationsBell";
import { calculateRiskLevel } from "@/lib/psicologo-utils";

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
  fecha_asignacion?: string;
  estado_inicial?: number;
  estado_actual?: number;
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
  calificacion?: number;
  estudiante: {
    nombres: string;
    apellidos: string;
  };
}

interface FichaPsicologica {
  id: string;
  estudiante_id: string;
  psicologo_id: string;
  motivo_consulta: string;
  observaciones_clinicas: string;
  diagnostico: string;
  plan_tratamiento: string;
  calificacion?: number;
  created_at?: string;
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
    permitir_retrasada: boolean;
    requiere_archivo: boolean;
    tipos_archivo: string;
    permitir_multiples_archivos: boolean;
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

  interface PruebaAsignada {
    id: string;
    titulo: string;
    tipo_prueba: string;
    fecha_inicio: string;
    fecha_fin: string;
    completada: boolean;
    permitir_retrasada: boolean;
    resultado: any;
    nota: number | null;
    estudiante: {
      nombres: string;
      apellidos: string;
    };
  }

interface Estudio {
  id: string;
  psicologo_id: string;
  titulo: string;
  institucion: string;
  fecha_obtencion: string;
  archivo_url: string | null;
}


interface TestAnsiedad {
  id: string;
  puntaje_total: number;
  nivel_ansiedad: string;
  es_test_inicial: boolean;
  created_at: string;
}

interface TareaHistorial {
  id: string;
  tipo: "tarea" | "prueba";
  titulo: string;
  fecha: string;
  estado: string;
  nota: number | null;
  resultado?: any;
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

const preguntasIniciales = [
  { id: 1, texto: "¿Con qué frecuencia te sientes nervioso o ansioso?" },
  { id: 2, texto: "¿Tienes dificultad para controlar tus preocupaciones?" },
  { id: 3, texto: "¿Te sientes inquieto o con dificultad para relajarte?" },
  { id: 4, texto: "¿Te irritas con facilidad?" },
  { id: 5, texto: "¿Sientes miedo de que algo terrible pueda pasar?" },
];

export default function PsicologoDashboard() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [actividadesAsignadas, setActividadesAsignadas] = useState<ActividadAsignada[]>([]);
  const [pruebasAsignadas, setPruebasAsignadas] = useState<PruebaAsignada[]>([]);
  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "estudiantes" | "actividades" | "asignadas" | "citas" | "pruebas" | "perfil">("dashboard");
  const [selectedEstudiante, setSelectedEstudiante] = useState<Estudiante | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showEvaluateModal, setShowEvaluateModal] = useState(false);
  const [showFichaModal, setShowFichaModal] = useState(false);
  const [showFichaHistoryModal, setShowFichaHistoryModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showCitaActionModal, setShowCitaActionModal] = useState(false);
  const [showEstudioModal, setShowEstudioModal] = useState(false);
  const [showStudentDetailPanel, setShowStudentDetailPanel] = useState(false);
  const [showEnhancedCitaModal, setShowEnhancedCitaModal] = useState(false);
  const [dashboardMetrics, setDashboardMetrics] = useState<any>(null);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [selectedCita, setSelectedCita] = useState<Cita | null>(null);
  const [selectedActividadAsignada, setSelectedActividadAsignada] = useState<ActividadAsignada | null>(null);
  const [selectedPruebaAsignada, setSelectedPruebaAsignada] = useState<PruebaAsignada | null>(null);
  const [showEvaluatePruebaModal, setShowEvaluatePruebaModal] = useState(false);
  
  const [estudioForm, setEstudioForm] = useState({
    titulo: "",
    institucion: "",
    fecha_obtencion: "",
    archivo: null as File | null,
    archivo_url: "",
  });

  const [evaluatePruebaForm, setEvaluatePruebaForm] = useState({
    nota: "",
  });
  const [fichasHistory, setFichasHistory] = useState<FichaPsicologica[]>([]);
  const [studentHistory, setStudentHistory] = useState<{
    tests: TestAnsiedad[];
    emociones: RegistroEmocion[];
    tareas: TareaHistorial[];
    fichas?: FichaPsicologica[];
    chartData?: any[];
    estado_inicial?: number;
    estado_actual?: number;
  } | null>(null);
  
  const [fichaForm, setFichaForm] = useState({
    motivo_consulta: "",
    observaciones_clinicas: "",
    diagnostico: "",
    plan_tratamiento: "",
    calificacion: 0,
    fecha: new Date().toISOString().split("T")[0],
  });

  const [testForm, setTestForm] = useState({
    estudiante_id: "",
    titulo: "Test de Seguimiento",
    tipo_prueba: "Ansiedad",
    fecha_inicio: "",
    fecha_fin: "",
    permitir_retrasada: true,
    preguntas: [
      { 
        id: 1, 
        texto: "¿Con qué frecuencia te sientes nervioso o ansioso?", 
        calificacion_manual: false,
        opciones: [
          { valor: 0, texto: "Nunca" },
          { valor: 1, texto: "Raramente" },
          { valor: 2, texto: "A veces" },
          { valor: 3, texto: "Frecuentemente" },
          { valor: 4, texto: "Siempre" },
        ] 
      },
    ]
  });

  const addQuestion = () => {
    const newId = testForm.preguntas.length > 0 ? Math.max(...testForm.preguntas.map(q => q.id)) + 1 : 1;
    setTestForm({
      ...testForm,
      preguntas: [...testForm.preguntas, { 
        id: newId, 
        texto: "", 
        calificacion_manual: false,
        opciones: [
          { valor: 0, texto: "Nunca" },
          { valor: 1, texto: "Raramente" },
          { valor: 2, texto: "A veces" },
          { valor: 3, texto: "Frecuentemente" },
          { valor: 4, texto: "Siempre" },
        ] 
      }]
    });
  };

  const removeQuestion = (id: number) => {
    setTestForm({
      ...testForm,
      preguntas: testForm.preguntas.filter(q => q.id !== id)
    });
  };

  const toggleManualGrading = (id: number) => {
    setTestForm({
      ...testForm,
      preguntas: testForm.preguntas.map(q => q.id === id ? { ...q, calificacion_manual: !q.calificacion_manual } : q)
    });
  };

  const updateQuestion = (id: number, texto: string) => {
    setTestForm({
      ...testForm,
      preguntas: testForm.preguntas.map(q => q.id === id ? { ...q, texto } : q)
    });
  };

  const updateOption = (qId: number, oIndex: number, texto: string) => {
    setTestForm({
      ...testForm,
      preguntas: testForm.preguntas.map(q => q.id === qId ? {
        ...q,
        opciones: q.opciones.map((o, idx) => idx === oIndex ? { ...o, texto } : o)
      } : q)
    });
  };

  const [citaActionForm, setCitaActionForm] = useState({
    estado: "aceptada",
    observacion: "",
    fecha_sugerida: "",
    hora_sugerida: "",
    zoom_url: "",
    fecha: "",
    hora: "",
    calificacion: 0,
  });

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [actividadDetalles, setActividadDetalles] = useState<any>(null);
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  const [assignForm, setAssignForm] = useState({
    actividad_id: "",
    estudiante_id: "",
    fecha_inicio: "",
    hora_inicio: "",
    fecha_entrega: "",
    hora_entrega: "23:59",
    descripcion_personalizada: "",
    permitir_retrasada: false,
    requiere_archivo: false,
    tipos_archivo: "",
    permitir_multiples_archivos: false,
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
        .select("*, estudiante:estudiante_id(nombres, apellidos), actividad:actividad_id(titulo, tipo)")
        .eq("psicologo_id", user.id)
      .order("created_at", { ascending: false });

    if (asignadasData) {
      const now = new Date();
        const updatedData = asignadasData.map((act: ActividadAsignada) => {
          const deadline = new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`);
          if (act.estado === "pendiente" && now > deadline) {
            return { ...act, estado: act.permitir_retrasada ? "pendiente" : "vencida" };
          }
          return act;
        });
      setActividadesAsignadas(updatedData);
    }

    const { data: pruebasData } = await supabase
      .from("pruebas_asignadas")
      .select("*, estudiante:estudiante_id(nombres, apellidos)")
      .eq("psicologo_id", user.id)
      .order("created_at", { ascending: false });
    
    if (pruebasData) {
      setPruebasAsignadas(pruebasData);
    }

    const { data: estudiosData } = await supabase
      .from("estudios_psicologo")
      .select("*")
      .eq("psicologo_id", user.id)
      .order("created_at", { ascending: false });

    if (estudiosData) {
      setEstudios(estudiosData);
    }

    const { data: citasData } = await supabase
      .from("citas")
      .select("*, estudiante:estudiante_id(nombres, apellidos)")
      .eq("psicologo_id", user.id)
      .order("fecha", { ascending: false });

    if (citasData) {
      setCitas(citasData);
    }

    // Cargar métricas del dashboard
    await loadDashboardMetrics(user.id);

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const loadDashboardMetrics = async (psicologoId: string) => {
    try {
      setMetricsLoading(true);
      const response = await fetch(`/api/psicologo/dashboard-metrics`);
      if (response.ok) {
        const data = await response.json();
        setDashboardMetrics(data);
      }
    } catch (error) {
      console.error("Error loading dashboard metrics:", error);
    } finally {
      setMetricsLoading(false);
    }
  };

  const loadActividadDetalles = async (asignacionId: string) => {
    setLoadingDetalles(true);
    try {
      const response = await fetch(`/api/actividades/details?asignacion_id=${asignacionId}`);
      if (response.ok) {
        const data = await response.json();
        setActividadDetalles(data);
      }
    } catch (error) {
      console.error("Error loading activity details:", error);
    }
    setLoadingDetalles(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  const handleCitaAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCita) return;
    // Validaciones según estado elegido
    if ((citaActionForm.estado === "aceptada" || citaActionForm.estado === "reprogramada") && (!citaActionForm.fecha || !citaActionForm.hora)) {
      toast.error("Debe especificar fecha y hora para aceptar o reprogramar la cita");
      return;
    }

    const { error } = await supabase
      .from("citas")
        .update({
        estado: citaActionForm.estado,
        observacion_psicologo: citaActionForm.observacion,
        zoom_url: citaActionForm.zoom_url,
        calificacion: citaActionForm.estado === "completada" ? citaActionForm.calificacion : selectedCita.calificacion,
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

    // Crear notificación para el estudiante sobre el cambio de estado de la cita
    try {
      await supabase.from("notifications").insert({
        user_id: selectedCita.estudiante_id,
        actor_id: profile?.id,
        type: "cita_actualizada",
        title: `Cita ${citaActionForm.estado}`,
        message: citaActionForm.estado === "aceptada" ? "Tu cita ha sido aceptada por el psicólogo." : `La cita fue actualizada: ${citaActionForm.estado}`,
        metadata: { cita_id: selectedCita.id, estado: citaActionForm.estado, zoom_url: citaActionForm.zoom_url || null },
        is_read: false,
        related_table: "citas",
        related_id: selectedCita.id?.toString?.() || null
      });
    } catch (notifErr) {
      console.warn("No se pudo crear notificación de cita:", notifErr);
    }

    toast.success("Cita actualizada correctamente");
    setShowCitaActionModal(false);
    fetchData();
  };

  const handleSaveFicha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEstudiante) return;

    // Calcular nuevo estado actual basado en el anterior
    const ultimoEstadoActual = selectedEstudiante.estado_actual ?? selectedEstudiante.estado_inicial ?? 0;
    const nuevoEstadoActual = ultimoEstadoActual - (fichaForm.calificacion * 0.2);

    const { error: insertError } = await supabase
      .from("fichas_psicologicas")
      .insert({
        estudiante_id: selectedEstudiante.id,
        psicologo_id: profile?.id,
        motivo_consulta: fichaForm.motivo_consulta,
        observaciones_clinicas: fichaForm.observaciones_clinicas,
        diagnostico: fichaForm.diagnostico,
        plan_tratamiento: fichaForm.plan_tratamiento,
        calificacion: fichaForm.calificacion,
      });

    if (insertError) {
      toast.error("Error al guardar el progreso");
      return;
    }

    // Actualizar el estado actual en el perfil del estudiante
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ estado_actual: nuevoEstadoActual })
      .eq("id", selectedEstudiante.id);

    if (updateError) {
      console.error("Error al actualizar estado_actual:", updateError);
    }

    toast.success("Nuevo progreso registrado correctamente");
    setShowFichaModal(false);
    
    // Recargar datos de la ficha actual
    await openFichaHistory({ ...selectedEstudiante, estado_actual: nuevoEstadoActual });
  };

  const openFichaHistory = async (estudiante: Estudiante) => {
    const { data: fichasData } = await supabase
      .from("fichas_psicologicas")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .order("created_at", { ascending: false });

    // Si no tiene estado_inicial o estado_actual en el perfil, intentar recuperarlos o calcularlos
    let estadoInicial = estudiante.estado_inicial;
    if (estadoInicial === undefined || estadoInicial === null) {
      const { data: testData } = await supabase
        .from("test_ansiedad")
        .select("puntaje_total")
        .eq("estudiante_id", estudiante.id)
        .eq("es_test_inicial", true)
        .single();
      estadoInicial = testData?.puntaje_total || 0;
    }

    // Calcular estado actual si no viene del perfil actualizado
    const progresos = fichasData || [];
    let estadoActual = estadoInicial;
    // El cálculo es secuencial: EA = EA_prev - (calif * 0.2)
    // Esto equivale a: EA = EI - 0.2 * sum(calificaciones)
    // Pero lo calcularemos desde los más antiguos a los más recientes para ser fieles a la lógica recursiva
    const progresosCronologicos = [...progresos].reverse();
    progresosCronologicos.forEach(p => {
      estadoActual -= (p.calificacion || 0) * 0.2;
    });

    const estudianteActualizado = {
      ...estudiante,
      estado_inicial: estadoInicial,
      estado_actual: estadoActual,
      email: estudiante.email || "", // Asegurar que tenemos el email
    };

    setFichasHistory(progresos);
    setSelectedEstudiante(estudianteActualizado);
    setShowFichaHistoryModal(true);
  };

  const handleAssignTest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validación básica de fechas
    const inicio = new Date(testForm.fecha_inicio);
    const fin = new Date(testForm.fecha_fin);
    
    if (fin <= inicio) {
      toast.error("La fecha de entrega debe ser posterior a la fecha de inicio");
      return;
    }

    const { error } = await supabase.from("pruebas_asignadas").insert({
      psicologo_id: profile?.id,
      estudiante_id: testForm.estudiante_id,
      titulo: testForm.titulo,
      tipo_prueba: testForm.tipo_prueba,
      preguntas: testForm.preguntas,
      fecha_inicio: inicio.toISOString(),
      fecha_fin: fin.toISOString(),
      permitir_retrasada: testForm.permitir_retrasada,
      completada: false // Aseguramos que empiece como no completada
    });

    if (error) {
      console.error("Error al asignar prueba:", error);
      if (error.code === "PGRST204") {
        toast.error("Error de base de datos: Faltan columnas en 'pruebas_asignadas'. Por favor ejecuta el script SQL proporcionado.");
      } else {
        toast.error("Error al asignar la prueba: " + (error.message || "Error desconocido"));
      }
      return;
    }

    toast.success("Prueba evaluativa asignada correctamente");
    setShowTestModal(false);
    fetchData();
  };

  const handleAssignActivity = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedActividadAsignada) {
      // MODO EDICIÓN
      const { error } = await supabase
        .from("actividades_asignadas")
        .update({
          fecha_inicio: assignForm.fecha_inicio || new Date().toISOString().split("T")[0],
          hora_inicio: assignForm.hora_inicio || null,
          fecha_entrega: assignForm.fecha_entrega,
          hora_entrega: assignForm.hora_entrega || "23:59:00",
          descripcion_personalizada: assignForm.descripcion_personalizada,
          permitir_retrasada: assignForm.permitir_retrasada,
        })
        .eq("id", selectedActividadAsignada.id)
        .eq("psicologo_id", profile?.id);

      if (error) {
        toast.error("Error al actualizar actividad: " + error.message);
        return;
      }

      toast.success("Actividad actualizada exitosamente");
    } else {
      // MODO CREACIÓN
      const { data: newAsign, error } = await supabase
        .from("actividades_asignadas")
        .insert({
          actividad_id: assignForm.actividad_id,
          estudiante_id: assignForm.estudiante_id,
          psicologo_id: profile?.id,
          fecha_inicio: assignForm.fecha_inicio || new Date().toISOString().split("T")[0],
          hora_inicio: assignForm.hora_inicio || null,
          fecha_entrega: assignForm.fecha_entrega,
          hora_entrega: assignForm.hora_entrega || "23:59:00",
          descripcion_personalizada: assignForm.descripcion_personalizada,
          permitir_retrasada: assignForm.permitir_retrasada,
          requiere_archivo: assignForm.requiere_archivo,
          tipos_archivo: assignForm.tipos_archivo || null,
          permitir_multiples_archivos: assignForm.permitir_multiples_archivos,
          estado: "pendiente"
        })
        .select()
        .single();

      if (error) {
        console.error("Error Supabase:", error);
        toast.error("Error al asignar actividad: " + error.message);
        return;
      }

      // Crear notificación para el estudiante
      try {
        await supabase.from("notifications").insert({
          user_id: assignForm.estudiante_id,
          actor_id: profile?.id,
          type: "actividad_asignada",
          title: "Nueva actividad asignada",
          message: "Se te ha asignado una nueva actividad.",
          metadata: { actividad_id: assignForm.actividad_id, actividad_asignada_id: (newAsign as any)?.id },
          is_read: false,
          related_table: "actividades_asignadas",
          related_id: (newAsign as any)?.id?.toString?.() || null
        });
      } catch (notifErr) {
        console.warn("No se pudo crear notificación:", notifErr);
      }

      toast.success("Actividad asignada exitosamente");
    }

    setShowAssignModal(false);
    setSelectedActividadAsignada(null);
    setAssignForm({
      estudiante_id: "",
      actividad_id: "",
      fecha_inicio: "",
      hora_inicio: "",
      fecha_entrega: "",
      hora_entrega: "23:59:00",
      descripcion_personalizada: "",
      permitir_retrasada: false,
      requiere_archivo: false,
      tipos_archivo: "",
      permitir_multiples_archivos: false,
    });
    fetchData();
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
    fetchData();
  };

  const handleDeleteAsignacion = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta asignación?")) return;

    const { error } = await supabase
      .from("actividades_asignadas")
      .delete()
      .eq("id", id)
      .eq("psicologo_id", profile?.id);

    if (error) {
      toast.error("Error al eliminar asignación");
      return;
    }

    toast.success("Asignación eliminada");
    fetchData();
  };

  const handleEditAsignacion = (asignacion: ActividadAsignada) => {
    setAssignForm({
      estudiante_id: asignacion.estudiante_id || "",
      actividad_id: asignacion.actividad_id || "",
      fecha_inicio: asignacion.fecha_inicio || "",
      hora_inicio: asignacion.hora_inicio || "",
      fecha_entrega: asignacion.fecha_entrega,
      hora_entrega: asignacion.hora_entrega || "23:59:00",
      descripcion_personalizada: asignacion.descripcion_personalizada || "",
      permitir_retrasada: asignacion.permitir_retrasada,
      requiere_archivo: false,
      tipos_archivo: "",
      permitir_multiples_archivos: false,
    });
    setSelectedActividadAsignada(asignacion);
    setShowAssignModal(true);
  };

  const handleEvaluatePrueba = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPruebaAsignada) return;

    const { error } = await supabase
      .from("pruebas_asignadas")
      .update({
        nota: parseFloat(evaluatePruebaForm.nota),
        completada: true,
      })
      .eq("id", selectedPruebaAsignada.id);

    if (error) {
      toast.error("Error al evaluar prueba");
      return;
    }

    toast.success("Prueba evaluada exitosamente");
    setShowEvaluatePruebaModal(false);
    fetchData();
  };

  const handleSaveEstudio = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let archivoUrl = estudioForm.archivo_url || "";
    
    if (estudioForm.archivo) {
      const fileExt = estudioForm.archivo.name.split(".").pop();
      const fileName = `${profile?.id}_${Date.now()}.${fileExt}`;
      const filePath = `estudios/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("psicologos")
        .upload(filePath, estudioForm.archivo);

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage
          .from("psicologos")
          .getPublicUrl(filePath);
        archivoUrl = publicUrl;
      }
    }

    const { error } = await supabase.from("estudios_psicologo").insert({
      psicologo_id: profile?.id,
      titulo: estudioForm.titulo,
      institucion: estudioForm.institucion,
      fecha_obtencion: estudioForm.fecha_obtencion,
      archivo_url: archivoUrl || null,
    });

    if (error) {
      toast.error("Error al guardar estudio");
    } else {
      toast.success("Estudio agregado correctamente");
      setShowEstudioModal(false);
      setEstudioForm({ titulo: "", institucion: "", fecha_obtencion: "", archivo: null, archivo_url: "" });
      fetchData();
    }
    setLoading(false);
  };

  const handleDeleteEstudio = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este estudio?")) return;

    const { error } = await supabase.from("estudios_psicologo").delete().eq("id", id);

    if (error) {
      toast.error("Error al eliminar");
    } else {
      toast.success("Eliminado");
      fetchData();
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

    const { data: actividadesData } = await supabase
      .from("actividades_asignadas")
      .select("*, actividad:actividad_id(titulo)")
      .eq("estudiante_id", estudiante.id)
      .order("created_at", { ascending: false });

    const { data: pruebasData } = await supabase
      .from("pruebas_asignadas")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .order("created_at", { ascending: false });

    const tareas: TareaHistorial[] = [
      ...(actividadesData || []).map((a: any) => ({
        id: a.id,
        tipo: "tarea" as const,
        titulo: a.actividad?.titulo || "Tarea",
        fecha: a.fecha_entrega,
        estado: a.estado,
        nota: a.nota,
      })),
      ...(pruebasData || []).map((p: any) => ({
        id: p.id,
        tipo: "prueba" as const,
        titulo: p.titulo,
        fecha: p.fecha_fin,
        estado: p.completada ? "completada" : "pendiente",
        nota: p.resultado?.puntaje || null,
        resultado: p.resultado,
      })),
    ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

    const { data: fichasData } = await supabase
      .from("fichas_psicologicas")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .order("created_at", { ascending: false });

    const { data: citasData } = await supabase
      .from("citas")
      .select("*")
      .eq("estudiante_id", estudiante.id)
      .eq("estado", "completada")
      .not("calificacion", "is", null)
      .order("fecha", { ascending: false });

    // Preparar datos para el gráfico de evolución unificado
    const chartPointsMap: Record<string, any> = {};

    const addPoint = (date: string, key: string, value: number | null, name: string, originalValue?: number) => {
      if (value === null || value === undefined) return;
      const dateObj = new Date(date);
      const dateStr = dateObj.toLocaleDateString();
      if (!chartPointsMap[dateStr]) {
        chartPointsMap[dateStr] = { 
          fecha: dateStr,
          timestamp: dateObj.getTime(),
          detalles: []
        };
      }
      // Guardar el valor para la línea
      chartPointsMap[dateStr][key] = value;
      // Guardar detalles para el tooltip personalizado
      chartPointsMap[dateStr].detalles.push({
        key,
        name,
        value,
        originalValue: originalValue ?? value,
        color: key === 'ansiedad' ? '#EF4444' : 
               key === 'actividades' ? '#10B981' : 
               key === 'pruebas' ? '#3B82F6' : 
               key === 'clinico' ? '#8B5CF6' : '#F59E0B'
      });
    };

    // 1. Tests de Ansiedad (Convertimos de escala 0-40 a 0-20)
    (testsData || []).forEach(t => addPoint(t.created_at, 'ansiedad', t.puntaje_total / 2, `Test de Ansiedad (${t.nivel_ansiedad})`, t.puntaje_total));

    // 2. Actividades (Escala 0-20)
    (actividadesData || []).filter(a => a.estado === 'evaluada' && a.nota !== null)
      .forEach(a => addPoint(a.fecha_entrega, 'actividades', a.nota, a.actividad?.titulo || "Tarea", a.nota!));

    // 3. Pruebas (Escala dinámica, usualmente 0-20)
    (pruebasData || []).filter(p => (p.completada || p.nota !== null))
      .forEach(p => addPoint(p.fecha_fin || p.created_at, 'pruebas', p.nota || p.resultado?.puntaje, p.titulo, p.nota || p.resultado?.puntaje));

    // 4. Fichas Clínicas (Escala 0-20)
    (fichasData || []).forEach((f, idx) => addPoint(f.created_at!, 'clinico', f.calificacion || 0, `Revisión Clínica #${(fichasData?.length || 0) - idx}`, f.calificacion));

    // 5. Citas (Escala 0-20)
    (citasData || []).forEach(c => addPoint(c.fecha, 'citas', c.calificacion, "Sesión Psicológica", c.calificacion));

    const chartData = Object.values(chartPointsMap).sort((a, b) => a.timestamp - b.timestamp);

    // Calcular estados para consistencia
    let estadoInicial = estudiante.estado_inicial;
    if (estadoInicial === undefined || estadoInicial === null) {
      const { data: testData } = await supabase
        .from("test_ansiedad")
        .select("puntaje_total")
        .eq("estudiante_id", estudiante.id)
        .eq("es_test_inicial", true)
        .single();
      estadoInicial = testData?.puntaje_total || 0;
    }

    let estadoActual = estadoInicial;
    const progresos = fichasData || [];
    const progresosCronologicos = [...progresos].reverse();
    progresosCronologicos.forEach(p => {
      estadoActual -= (p.calificacion || 0) * 0.2;
    });

    setStudentHistory({
      tests: testsData || [],
      emociones: emocionesData || [],
      tareas,
      fichas: progresos,
      chartData,
      estado_inicial: estadoInicial,
      estado_actual: estadoActual
    });
    setShowHistoryModal(true);
  };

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
            <NotificationsBell userId={profile?.id} />
            <button onClick={handleLogout} className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
              <LogOut className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<Users className="text-[#3BB4C1]" />} label="Estudiantes" value={estudiantes.length} bgColor="bg-[#3BB4C1]/10" />
          <StatCard icon={<ClipboardList className="text-[#9B8AC4]" />} label="Tareas Pend." value={actividadesAsignadas.filter(a => a.estado === "pendiente").length} bgColor="bg-[#9B8AC4]/10" />
          <StatCard icon={<Star className="text-green-600" />} label="Evaluadas" value={actividadesAsignadas.filter(a => a.estado === "evaluada").length} bgColor="bg-green-100" />
          <StatCard icon={<Clock className="text-orange-600" />} label="Citas Pend." value={citas.filter(c => c.estado === "pendiente").length} bgColor="bg-orange-100" />
        </div>

        <div className="bg-white rounded-2xl card-shadow overflow-hidden">
          <div className="flex border-b overflow-x-auto">
            <TabButton active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} icon={<TrendingUp className="w-4 h-4" />} label="Dashboard" />
            <TabButton active={activeTab === "estudiantes"} onClick={() => setActiveTab("estudiantes")} icon={<Users className="w-4 h-4" />} label="Estudiantes" />
            <TabButton active={activeTab === "actividades"} onClick={() => setActiveTab("actividades")} icon={<ClipboardList className="w-4 h-4" />} label="Catálogo" />
            <TabButton active={activeTab === "asignadas"} onClick={() => setActiveTab("asignadas")} icon={<Calendar className="w-4 h-4" />} label="Tareas Asig." />
            <TabButton active={activeTab === "pruebas"} onClick={() => setActiveTab("pruebas")} icon={<FileText className="w-4 h-4" />} label="Pruebas Asig." />
            <TabButton active={activeTab === "citas"} onClick={() => setActiveTab("citas")} icon={<Clock className="w-4 h-4" />} label="Citas" />
            <TabButton active={activeTab === "perfil"} onClick={() => setActiveTab("perfil")} icon={<User className="w-4 h-4" />} label="Mi Perfil" />
          </div>

          <div className="p-6">
            {activeTab === "dashboard" && (
              <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
                {/* Métricas Principales */}
                {metricsLoading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3BB4C1]"></div>
                  </div>
                ) : dashboardMetrics ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl border border-blue-200 shadow-lg">
                        <p className="text-sm font-bold text-blue-600 uppercase mb-2">Total de Estudiantes</p>
                        <p className="text-4xl font-black text-blue-700">{dashboardMetrics.totalEstudiantes}</p>
                        <p className="text-xs text-blue-500 mt-2 font-semibold">Bajo tu supervisión</p>
                      </div>
                      <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-3xl border border-green-200 shadow-lg">
                        <p className="text-sm font-bold text-green-600 uppercase mb-2">Tareas Completadas</p>
                        <p className="text-4xl font-black text-green-700">{dashboardMetrics.tareasCompletadas}</p>
                        <p className="text-xs text-green-500 mt-2 font-semibold">{dashboardMetrics.tareasPendientes} pendientes</p>
                      </div>
                      <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl border border-purple-200 shadow-lg">
                        <p className="text-sm font-bold text-purple-600 uppercase mb-2">Pruebas Completadas</p>
                        <p className="text-4xl font-black text-purple-700">{dashboardMetrics.pruebasCompletadas}</p>
                        <p className="text-xs text-purple-500 mt-2 font-semibold">{dashboardMetrics.pruebasPendientes} pendientes</p>
                      </div>
                      <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl border border-orange-200 shadow-lg">
                        <p className="text-sm font-bold text-orange-600 uppercase mb-2">Citas Gestionadas</p>
                        <p className="text-4xl font-black text-orange-700">{dashboardMetrics.citasAceptadas}</p>
                        <p className="text-xs text-orange-500 mt-2 font-semibold">{dashboardMetrics.citasPendientes} por aceptar</p>
                      </div>
                    </div>

                    {/* Panel de Alto Riesgo */}
                    {dashboardMetrics.estudiantesAltoRiesgo && dashboardMetrics.estudiantesAltoRiesgo.length > 0 && (
                      <div className="p-6 bg-red-50 border-2 border-red-200 rounded-3xl shadow-xl">
                        <h3 className="text-lg font-black text-red-700 mb-4 flex items-center gap-2">
                          <AlertCircle className="w-6 h-6" /> Estudiantes en Alto Riesgo ({dashboardMetrics.estudiantesAltoRiesgo.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {dashboardMetrics.estudiantesAltoRiesgo.map((est: any) => (
                            <div key={est.id} className="p-4 bg-white rounded-2xl border border-red-100 flex items-center justify-between">
                              <div>
                                <p className="font-bold text-slate-800">{est.nombres} {est.apellidos}</p>
                                <p className="text-sm text-red-600 font-semibold">{est.razon_riesgo}</p>
                              </div>
                              <button
                                onClick={() => setSelectedEstudiante(est)}
                                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700"
                              >
                                Intervenir
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Calendario de Citas */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg">
                      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#3BB4C1]" /> Calendario de Citas
                      </h3>
                      <PsicologoCalendar 
                        citas={citas.map((c: any) => ({
                          id: c.id,
                          fecha: c.fecha,
                          hora: c.hora,
                          estudiante: `${c.estudiante?.nombres} ${c.estudiante?.apellidos}`,
                          estado: c.estado,
                          lugar: c.lugar || "Por definir",
                          observaciones: c.observacion_psicologo || ""
                        }))}
                        onCitaClick={(cita) => {
                          const fullCita = citas.find(c => c.id === cita.id);
                          if (fullCita) {
                            setSelectedCita(fullCita);
                            setShowEnhancedCitaModal(true);
                          }
                        }}
                      />
                    </div>

                    {/* Gráfico de Evolución Promedio */}
                    {dashboardMetrics.chartData && dashboardMetrics.chartData.length > 0 && (
                      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-[#3BB4C1]" /> Evolución Promedio de Estudiantes
                        </h3>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={dashboardMetrics.chartData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                              <XAxis dataKey="mes" fontSize={12} />
                              <YAxis fontSize={12} domain={[0, 100]} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px" }}
                              />
                              <Legend />
                              <Line 
                                type="monotone" 
                                dataKey="progresoPromedio" 
                                stroke="#3BB4C1" 
                                strokeWidth={3}
                                name="Progreso Promedio (%)"
                                dot={{ r: 5 }}
                              />
                              <Line 
                                type="monotone" 
                                dataKey="ansiedadPromedio" 
                                stroke="#EF4444" 
                                strokeWidth={3}
                                name="Ansiedad Promedio"
                                dot={{ r: 5 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            )}
            {activeTab === "estudiantes" && (
              <div className="grid gap-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                {estudiantes.map((est) => (
                  <div key={est.id} className="p-4 rounded-2xl border border-slate-100 hover:border-[#3BB4C1]/30 hover:shadow-md transition-all flex items-center justify-between bg-white group">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-[#3BB4C1] to-[#9B8AC4] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-[#3BB4C1]/20 group-hover:scale-105 transition-transform">
                        {est.nombres.charAt(0)}{est.apellidos.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-800 text-lg">{est.nombres} {est.apellidos}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold uppercase">{est.carrera}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{est.codigo_generado}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <ActionIconButton onClick={() => { setSelectedEstudiante(est); setShowStudentDetailPanel(true); }} icon={<User className="w-5 h-5" />} color="text-slate-600" bg="bg-slate-100" title="Ver Detalles" />
                      <ActionIconButton onClick={() => viewStudentHistory(est)} icon={<TrendingUp className="w-5 h-5" />} color="text-[#3BB4C1]" bg="bg-[#3BB4C1]/10" title="Ver Evolución" />
                      <ActionIconButton onClick={() => openFichaHistory(est)} icon={<History className="w-5 h-5" />} color="text-orange-600" bg="bg-orange-50" title="Historial Clínico" />
                      <ActionIconButton onClick={() => { setSelectedEstudiante(est); setShowFichaModal(true); }} icon={<Plus className="w-5 h-5" />} color="text-[#9B8AC4]" bg="bg-[#9B8AC4]/10" title="Nueva Ficha" />
                      <ActionIconButton onClick={() => { setTestForm({ ...testForm, estudiante_id: est.id }); setShowTestModal(true); }} icon={<FileText className="w-5 h-5" />} color="text-blue-600" bg="bg-blue-50" title="Asignar Prueba" />
                      <ActionIconButton onClick={() => { setAssignForm({ ...assignForm, estudiante_id: est.id }); setShowAssignModal(true); }} icon={<ClipboardList className="w-5 h-5" />} color="text-green-600" bg="bg-green-50" title="Asignar Tarea" />
                    </div>
                  </div>
                ))}
                {estudiantes.length === 0 && (
                  <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                    <Users className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold">No tienes estudiantes asignados aún.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "actividades" && (
              <div className="grid md:grid-cols-2 gap-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                {actividades.map((act) => (
                  <div key={act.id} className="p-5 rounded-2xl border border-slate-100 bg-white hover:border-[#3BB4C1]/30 transition-all shadow-sm">
                    <div className="flex justify-between items-start">
                      <h3 className="font-black text-slate-800 leading-tight">{act.titulo}</h3>
                      <span className="px-2 py-0.5 bg-[#3BB4C1]/10 text-[#3BB4C1] rounded-lg text-[10px] font-black uppercase whitespace-nowrap">{act.tipo}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{act.descripcion}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                      <span className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase">
                        <Clock className="w-3 h-3" /> {act.duracion_minutos} min
                      </span>
                      <button 
                        onClick={() => { setAssignForm({ ...assignForm, actividad_id: act.id }); setShowAssignModal(true); }}
                        className="text-[10px] font-black text-[#3BB4C1] uppercase hover:underline"
                      >
                        Asignar ahora
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "asignadas" && (
              <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                {actividadesAsignadas.map((act) => (
                  <div key={act.id} className="p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-800">{act.actividad?.titulo}</h3>
                        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold uppercase">{act.actividad?.tipo}</span>
                      </div>
                      <p className="text-sm text-gray-500">{act.estudiante?.nombres} {act.estudiante?.apellidos}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-gray-400">Vence: {new Date(act.fecha_entrega).toLocaleDateString()} {act.hora_entrega?.slice(0, 5)}</p>
                          {act.estado === "pendiente" && new Date() > new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`) && act.permitir_retrasada && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded text-[10px] font-black uppercase">Atrasada</span>
                          )}
                          {!act.permitir_retrasada && <span className="text-[10px] text-red-500 font-bold uppercase flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Sin prórroga</span>}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {(act.estado === "completada" || act.estado === "evaluada") && act.nota !== null && (
                        <div className="text-right border-r pr-4 border-slate-100">
                          <p className="text-[10px] font-black text-slate-400 uppercase">Calificación</p>
                          <p className="font-black text-[#3BB4C1] leading-none">{act.nota}/20</p>
                        </div>
                      )}
                      <div className="flex flex-col items-end gap-1">
                        <StatusBadge status={act.estado} />
                        <div className="flex items-center gap-1">
                          {act.estado !== "evaluada" && (
                            <button 
                              onClick={() => { 
                                setSelectedActividadAsignada(act); 
                                setShowEvaluateModal(true);
                                loadActividadDetalles(act.id);
                              }} 
                              className="px-3 py-1 bg-[#3BB4C1] text-white rounded-lg text-[10px] font-black uppercase hover:bg-[#2A9BA7] transition-colors"
                            >
                              Evaluar
                            </button>
                          )}
                          <button 
                            onClick={() => handleEditAsignacion(act)}
                            className="px-2 py-1 bg-blue-100 text-blue-600 rounded-lg text-[10px] font-black uppercase hover:bg-blue-200 transition-colors"
                            title="Editar asignación"
                          >
                            ✎ Editar
                          </button>
                          <button 
                            onClick={() => handleDeleteAsignacion(act.id)}
                            className="px-2 py-1 bg-red-100 text-red-600 rounded-lg text-[10px] font-black uppercase hover:bg-red-200 transition-colors"
                            title="Eliminar asignación"
                          >
                            🗑 Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {actividadesAsignadas.length === 0 && (
                  <p className="text-center text-gray-400 italic py-8">No hay tareas asignadas</p>
                )}
              </div>
            )}

                {activeTab === "pruebas" && (
                  <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                  {pruebasAsignadas.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-gray-800">{p.titulo}</h3>
                          <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold uppercase">{p.tipo_prueba}</span>
                        </div>
                        <p className="text-sm text-gray-500">{p.estudiante?.nombres} {p.estudiante?.apellidos}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-gray-400">Rango: {new Date(p.fecha_inicio).toLocaleDateString()} - {new Date(p.fecha_fin).toLocaleDateString()}</p>
                          {!p.completada && new Date() > new Date(p.fecha_fin) && p.permitir_retrasada && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded text-[10px] font-black uppercase">Atrasada</span>
                          )}
                          {!p.permitir_retrasada && <span className="text-[10px] text-red-500 font-bold uppercase flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Sin prórroga</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {p.completada && p.resultado && (
                          <div className="text-right border-r pr-4 border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase">Puntaje</p>
                            <p className="font-black text-[#3BB4C1] leading-none">{p.resultado.puntaje}</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">{p.resultado.nivel}</p>
                          </div>
                        )}
                          <div className="flex flex-col items-end gap-1">
                            <StatusBadge status={p.completada ? "completada" : (new Date() > new Date(p.fecha_fin) && !p.permitir_retrasada ? "vencida" : "pendiente")} />
                            {!p.nota && (
                              <button 
                                onClick={() => { setSelectedPruebaAsignada(p); setShowEvaluatePruebaModal(true); }} 
                                className="px-3 py-1 bg-[#3BB4C1] text-white rounded-lg text-[10px] font-black uppercase hover:bg-[#2A9BA7] transition-colors"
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


            {activeTab === "citas" && (
              <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                {citas.map((cita) => (
                  <div key={cita.id} className="p-4 rounded-2xl border border-slate-100 flex items-center justify-between bg-white hover:border-[#3BB4C1]/30 transition-all shadow-sm group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-[#3BB4C1]/10 group-hover:text-[#3BB4C1] transition-colors">
                        <Calendar className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-800">{cita.estudiante?.nombres} {cita.estudiante?.apellidos}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {new Date(cita.fecha).toLocaleDateString()} · {cita.hora.slice(0, 5)}
                          </p>
                        </div>
                      </div>
                    </div>
                      <div className="flex items-center gap-4">
                        {cita.estado === "completada" && cita.calificacion !== undefined && (
                          <div className="text-right border-r pr-4 border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Nota Sesión</p>
                            <p className="font-black text-[#F59E0B] text-xl leading-none">{cita.calificacion}<span className="text-[10px] text-slate-300 ml-0.5">/20</span></p>
                          </div>
                        )}
                        <div className="flex flex-col items-end gap-1">
                          <StatusBadge status={cita.estado} />
                          <button 
                            onClick={() => {
                              setSelectedCita(cita);
                              setCitaActionForm({
                                ...citaActionForm,
                                estado: cita.estado === "pendiente" ? "aceptada" : cita.estado,
                                fecha: cita.fecha,
                                hora: cita.hora,
                                zoom_url: cita.zoom_url || ""
                              });
                              setShowCitaActionModal(true);
                            }} 
                            className="px-4 py-1.5 bg-[#3BB4C1] text-white rounded-xl text-[10px] font-black uppercase hover:bg-[#2A9BA7] transition-all shadow-md shadow-[#3BB4C1]/10 mt-1"
                          >
                            Gestionar
                          </button>
                        </div>
                    </div>
                  </div>
                ))}
                {citas.length === 0 && (
                  <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                    <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold">No hay citas registradas.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "perfil" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Mi Perfil Profesional</h3>
                    <p className="text-sm text-slate-500">Gestiona tus títulos, estudios y certificados.</p>
                  </div>
                  <button 
                    onClick={() => setShowEstudioModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#3BB4C1] text-white rounded-xl font-bold hover:bg-[#2A9BA7] transition-all shadow-md"
                  >
                    <Plus className="w-5 h-5" /> Agregar Estudio
                  </button>
                </div>

                <div className="grid gap-4">
                  {estudios.map((est) => (
                    <div key={est.id} className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-[#3BB4C1]/10 rounded-xl flex items-center justify-center text-[#3BB4C1]">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-black text-slate-800 text-lg">{est.titulo}</h4>
                          <p className="text-sm font-bold text-slate-500">{est.institucion}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] text-slate-400 font-bold uppercase">{est.fecha_obtencion}</span>
                            {est.archivo_url && (
                              <a 
                                href={est.archivo_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-[10px] text-[#3BB4C1] font-black uppercase hover:underline flex items-center gap-1"
                              >
                                <Plus className="w-3 h-3" /> Ver Certificado
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                        <button 
                          onClick={() => handleDeleteEstudio(est.id)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                  ))}
                  {estudios.length === 0 && (
                    <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                      <Star className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                      <p className="text-slate-400 font-bold">Aún no has agregado tus estudios profesionales.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals are simplified for brevity in this response but implement the same logic as previous version */}
        {showFichaModal && (
          <Modal title={`Nuevo progreso para : "${selectedEstudiante?.nombres} ${selectedEstudiante?.apellidos}"`} onClose={() => setShowFichaModal(false)}>
            <form onSubmit={handleSaveFicha} className="space-y-6 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                <div className="flex items-center gap-4">
                  <label className="text-sm font-black text-slate-500 uppercase w-24">Fecha:</label>
                  <input 
                    type="date" 
                    className="input-style flex-1 bg-white" 
                    value={fichaForm.fecha} 
                    onChange={e => setFichaForm({...fichaForm, fecha: e.target.value})} 
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-500 uppercase">Observación / Nota de Sesión:</label>
                  <textarea 
                    className="input-style w-full min-h-[150px] resize-none bg-white" 
                    placeholder="Escribe aquí las observaciones clínicas o notas de la sesión..." 
                    value={fichaForm.observaciones_clinicas} 
                    onChange={e => setFichaForm({...fichaForm, observaciones_clinicas: e.target.value})} 
                    required 
                  />
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-br from-[#3BB4C1]/5 to-[#9B8AC4]/5 rounded-2xl border border-[#3BB4C1]/20">
                <label className="text-xs font-black text-[#3BB4C1] uppercase tracking-wide flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#F59E0B]" /> Calificación del Progreso (0-20)
                </label>
                <div className="flex items-center gap-4 mt-3">
                  <input 
                    type="range" 
                    min="0" 
                    max="20" 
                    step="0.5"
                    className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3BB4C1]" 
                    value={fichaForm.calificacion} 
                    onChange={e => setFichaForm({...fichaForm, calificacion: parseFloat(e.target.value)})}
                    required
                  />
                  <div className="w-16 h-12 bg-white rounded-xl border-2 border-[#3BB4C1] flex items-center justify-center shadow-sm">
                    <span className="text-xl font-black text-[#3BB4C1]">{fichaForm.calificacion}</span>
                  </div>
                </div>
                <p className="text-[10px] text-[#3BB4C1] font-bold mt-2 italic text-center">Escala de 0 a 20 puntos</p>
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setFichaForm({ ...fichaForm, observaciones_clinicas: "", calificacion: 0, fecha: new Date().toISOString().split("T")[0] })}
                  className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all text-sm uppercase tracking-wider"
                >
                  Limpiar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-2.5 bg-[#3BB4C1] text-white rounded-xl font-black hover:bg-[#2A9BA7] transition-all shadow-lg shadow-[#3BB4C1]/20 text-sm uppercase tracking-wider"
                >
                  Guardar Progreso
                </button>
              </div>
            </form>
          </Modal>
        )}

        {showFichaHistoryModal && (
          <Modal title={`Ficha Clínica: ${selectedEstudiante?.nombres} ${selectedEstudiante?.apellidos}`} onClose={() => setShowFichaHistoryModal(false)}>
            <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-4 custom-scrollbar">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Información General</p>
                  <p className="text-sm font-bold text-slate-700">Asignado: {selectedEstudiante?.fecha_asignacion ? new Date(selectedEstudiante.fecha_asignacion).toLocaleDateString() : "Recientemente"}</p>
                  <p className="text-xs text-[#3BB4C1] font-medium">{selectedEstudiante?.email}</p>
                </div>
                <div className="w-10 h-10 bg-[#3BB4C1]/10 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-[#3BB4C1]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-110 transition-transform">
                    <TrendingUp className="w-12 h-12 text-slate-900" />
                  </div>
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Estado Inicial</p>
                  <p className="text-3xl font-black text-slate-800">{selectedEstudiante?.estado_inicial?.toFixed(2)}</p>
                  <p className="text-[9px] text-slate-400 font-bold mt-2 leading-tight">Puntaje base del test de ansiedad inicial.</p>
                </div>
                
                <div className="p-4 bg-gradient-to-br from-[#3BB4C1]/10 to-[#3BB4C1]/5 rounded-2xl border border-[#3BB4C1]/30 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-110 transition-transform">
                    <Brain className="w-12 h-12 text-[#3BB4C1]" />
                  </div>
                  <p className="text-[10px] font-black text-[#3BB4C1] uppercase mb-1">Estado Actual</p>
                  <p className="text-3xl font-black text-[#3BB4C1]">{selectedEstudiante?.estado_actual?.toFixed(2)}</p>
                  <p className="text-[9px] text-[#3BB4C1] font-bold mt-2 leading-tight">EA = EA(prev) - (Calificación * 0.2)</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <History className="w-4 h-4 text-[#9B8AC4]" /> Línea de Tiempo
                  </h3>
                  <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500">
                    {fichasHistory.length} registros
                  </span>
                </div>
                
                <div className="space-y-4">
                  {fichasHistory.map((f, idx) => (
                    <div key={f.id} className="p-5 border border-slate-200 rounded-2xl relative bg-white hover:border-[#3BB4C1]/50 transition-all shadow-sm group">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-black text-slate-800 text-lg">Revisión #{fichasHistory.length - idx}</h4>
                          <p className="text-xs font-bold text-slate-400 flex items-center gap-1 mt-0.5 uppercase">
                            <Calendar className="w-3 h-3" /> {new Date(f.created_at!).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-center bg-slate-50 p-2 rounded-xl border border-slate-100 group-hover:bg-[#3BB4C1]/5 group-hover:border-[#3BB4C1]/20 transition-all">
                          <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Nota</p>
                          <p className="text-xl font-black text-[#3BB4C1] leading-none">{f.calificacion}<span className="text-[10px] text-slate-300 ml-0.5">/20</span></p>
                        </div>
                      </div>
                      
                      <div className="pt-3 border-t border-slate-50">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-2 flex items-center gap-1">
                          <FileText className="w-3 h-3" /> Observaciones Clínicas
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed italic">
                          "{f.observaciones_clinicas}"
                        </p>
                      </div>
                    </div>
                  ))}
                  {fichasHistory.length === 0 && (
                    <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                      <History className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                      <p className="text-sm font-bold text-slate-400">No hay registros de evolución aún.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 pt-6 pb-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">¿Deseas registrar una nueva sesión?</p>
                <button 
                  onClick={() => { setShowFichaHistoryModal(false); setShowFichaModal(true); }}
                  className="px-10 py-3 bg-gradient-to-r from-[#3BB4C1] to-[#2A9BA7] text-white rounded-xl font-black hover:scale-105 transition-all shadow-xl shadow-[#3BB4C1]/20 text-sm uppercase tracking-wider"
                >
                  Nuevo Registro Clínico
                </button>
              </div>
            </div>
          </Modal>
        )}

      {showEstudioModal && (
        <Modal title="Agregar Título / Estudio" onClose={() => setShowEstudioModal(false)}>
          <form onSubmit={handleSaveEstudio} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Título / Especialidad</label>
              <input 
                type="text" 
                className="input-style" 
                placeholder="Ej: Licenciatura en Psicología Clínica" 
                value={estudioForm.titulo} 
                onChange={e => setEstudioForm({...estudioForm, titulo: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Institución</label>
              <input 
                type="text" 
                className="input-style" 
                placeholder="Ej: Universidad Nacional" 
                value={estudioForm.institucion} 
                onChange={e => setEstudioForm({...estudioForm, institucion: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Fecha de Obtención</label>
              <input 
                type="date" 
                className="input-style" 
                value={estudioForm.fecha_obtencion} 
                onChange={e => setEstudioForm({...estudioForm, fecha_obtencion: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Cargar Certificado (Opcional)</label>
              <input 
                type="file" 
                className="input-style pt-2" 
                onChange={e => setEstudioForm({...estudioForm, archivo: e.target.files?.[0] || null})} 
              />
              <p className="text-[10px] text-slate-400 mt-1 italic">Puedes subir una imagen o PDF de tu título.</p>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">O ingresa una URL (Opcional)</label>
              <input 
                type="url" 
                className="input-style" 
                placeholder="https://ejemplo.com/mi-certificado.pdf"
                value={estudioForm.archivo_url} 
                onChange={e => setEstudioForm({...estudioForm, archivo_url: e.target.value})} 
              />
              <p className="text-[10px] text-slate-400 mt-1 italic">Si tienes el certificado en línea, pega aquí la URL.</p>
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-lg mt-4 shadow-lg shadow-[#3BB4C1]/20">
              {loading ? "Guardando..." : "Guardar Estudio"}
            </button>
          </form>
        </Modal>
      )}

      {showTestModal && (
        <Modal title="Asignar Prueba Evaluativa" onClose={() => setShowTestModal(false)}>
          <form onSubmit={handleAssignTest} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-bold text-gray-500">Título de la prueba</label>
                <input type="text" className="input-style" placeholder="Ej: Test de Ansiedad Semanal" value={testForm.titulo} onChange={e => setTestForm({...testForm, titulo: e.target.value})} required />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500">Tipo de Prueba</label>
                <select className="input-style" value={testForm.tipo_prueba} onChange={e => setTestForm({...testForm, tipo_prueba: e.target.value})}>
                  <option value="Ansiedad">Ansiedad</option>
                  <option value="Depresión">Depresión</option>
                  <option value="Estrés">Estrés</option>
                  <option value="Personalizado">Personalizado</option>
                </select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" id="retrasada" checked={testForm.permitir_retrasada} onChange={e => setTestForm({...testForm, permitir_retrasada: e.target.checked})} className="w-4 h-4 text-[#3BB4C1] border-gray-300 rounded focus:ring-[#3BB4C1]" />
                <label htmlFor="retrasada" className="text-sm font-medium text-gray-700">Permitir retraso</label>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500">Fecha Envío (Inicio)</label>
                <input type="datetime-local" className="input-style" value={testForm.fecha_inicio} onChange={e => setTestForm({...testForm, fecha_inicio: e.target.value})} required />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500">Fecha Entrega (Fin)</label>
                <input type="datetime-local" className="input-style" value={testForm.fecha_fin} onChange={e => setTestForm({...testForm, fecha_fin: e.target.value})} required />
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">Preguntas y Respuestas</h3>
                <button type="button" onClick={addQuestion} className="text-xs bg-[#3BB4C1]/10 text-[#3BB4C1] px-3 py-1 rounded-lg font-bold hover:bg-[#3BB4C1]/20 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Agregar Pregunta
                </button>
              </div>
              
              <div className="space-y-6">
                {testForm.preguntas.map((q, qIdx) => (
                  <div key={q.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative">
                    <button type="button" onClick={() => removeQuestion(q.id)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500">
                      <X className="w-4 h-4" />
                    </button>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-black uppercase text-gray-400">Pregunta {qIdx + 1}</label>
                          <div className="flex items-center gap-2">
                            <label className="text-[10px] font-black uppercase text-[#3BB4C1]">Calificación Manual</label>
                            <input 
                              type="checkbox" 
                              checked={q.calificacion_manual} 
                              onChange={() => toggleManualGrading(q.id)}
                              className="w-3 h-3 text-[#3BB4C1] border-gray-300 rounded focus:ring-[#3BB4C1]"
                            />
                          </div>
                        </div>
                        <input type="text" className="input-style bg-white" placeholder="Escribe la pregunta..." value={q.texto} onChange={e => updateQuestion(q.id, e.target.value)} required />
                      </div>
                      
                      {!q.calificacion_manual ? (
                        <div className="grid grid-cols-1 gap-2 animate-in fade-in duration-300">
                          <label className="text-[10px] font-black uppercase text-gray-400">Opciones de Respuesta</label>
                          {q.opciones.map((o, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-2">
                              <span className="text-xs font-bold text-gray-400 w-4">{o.valor}</span>
                              <input type="text" className="input-style bg-white py-1 text-sm" placeholder={`Opción ${oIdx}`} value={o.texto} onChange={e => updateOption(q.id, oIdx, e.target.value)} required />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 bg-white/50 rounded-xl border border-dashed border-[#3BB4C1]/30 animate-in zoom-in-95 duration-300">
                          <p className="text-[10px] text-[#3BB4C1] font-bold italic">
                            Esta pregunta será de respuesta abierta. El estudiante podrá escribir su respuesta y tú asignarás la calificación posteriormente.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="w-full btn-primary py-3 text-lg mt-4 shadow-lg shadow-[#3BB4C1]/20">Asignar Prueba</button>
          </form>
        </Modal>
      )}

      {/* Other modals (Assign, Evaluate, History, CitaAction) remain with existing logic */}
        {showAssignModal && (
          <Modal title={selectedActividadAsignada ? "Editar Actividad" : "Asignar Actividad / Tarea"} onClose={() => {setShowAssignModal(false); setSelectedActividadAsignada(null);}}>
            <form onSubmit={handleAssignActivity} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Seleccionar Actividad del Catálogo</label>
                  <select 
                    className="input-style mt-1" 
                    value={assignForm.actividad_id} 
                    onChange={e => setAssignForm({...assignForm, actividad_id: e.target.value})} 
                    disabled={!!selectedActividadAsignada}
                    required
                  >
                    <option value="">Seleccionar actividad</option>
                    {actividades.map(a => <option key={a.id} value={a.id}>{a.titulo} ({a.tipo})</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha de Inicio</label>
                    <input 
                      type="date" 
                      className="input-style mt-1" 
                      value={assignForm.fecha_inicio} 
                      onChange={e => setAssignForm({...assignForm, fecha_inicio: e.target.value})} 
                      required 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Hora de Inicio</label>
                    <input 
                      type="time" 
                      className="input-style mt-1" 
                      value={assignForm.hora_inicio} 
                      onChange={e => setAssignForm({...assignForm, hora_inicio: e.target.value})} 
                    />
                  </div>
                </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha de Entrega</label>
                      <input 
                        type="date" 
                        className="input-style mt-1" 
                        value={assignForm.fecha_entrega} 
                        onChange={e => setAssignForm({...assignForm, fecha_entrega: e.target.value})} 
                        required 
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Hora de Entrega</label>
                      <input 
                        type="time" 
                        className="input-style mt-1" 
                        value={assignForm.hora_entrega} 
                        onChange={e => setAssignForm({...assignForm, hora_entrega: e.target.value})} 
                      />
                    </div>
                  </div>

                    <div className="flex items-center gap-2 py-2">
                      <input 
                        type="checkbox" 
                        id="permitir_retrasada_act" 
                        checked={assignForm.permitir_retrasada} 
                        onChange={e => setAssignForm({...assignForm, permitir_retrasada: e.target.checked})} 
                        className="w-4 h-4 text-[#3BB4C1] border-gray-300 rounded focus:ring-[#3BB4C1]" 
                      />
                      <label htmlFor="permitir_retrasada_act" className="text-sm font-medium text-gray-700">Permitir retraso (Entrega tardía)</label>
                    </div>

                    <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          id="requiere_archivo" 
                          checked={assignForm.requiere_archivo} 
                          onChange={e => setAssignForm({...assignForm, requiere_archivo: e.target.checked})} 
                          className="w-4 h-4 text-[#3BB4C1] border-gray-300 rounded focus:ring-[#3BB4C1]" 
                        />
                        <label htmlFor="requiere_archivo" className="text-sm font-bold text-slate-700">Solicitar entrega de archivos</label>
                      </div>

                      {assignForm.requiere_archivo && (
                        <div className="space-y-3 pl-6 animate-in fade-in slide-in-from-top-1 duration-200">
                          <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase">Tipos de archivos permitidos</label>
                            <select 
                              className="input-style mt-1 bg-white" 
                              value={assignForm.tipos_archivo} 
                              onChange={e => setAssignForm({...assignForm, tipos_archivo: e.target.value})}
                            >
                              <option value="">Cualquier archivo</option>
                              <option value="image/*">Imágenes (JPG, PNG, etc)</option>
                              <option value="video/*">Videos</option>
                              <option value="audio/*">Audios</option>
                              <option value="application/pdf">Documentos PDF</option>
                              <option value="image/*,application/pdf">Imágenes y PDFs</option>
                            </select>
                          </div>
                          <div className="flex items-center gap-2">
                            <input 
                              type="checkbox" 
                              id="permitir_multiples_archivos" 
                              checked={assignForm.permitir_multiples_archivos} 
                              onChange={e => setAssignForm({...assignForm, permitir_multiples_archivos: e.target.checked})} 
                              className="w-4 h-4 text-[#3BB4C1] border-gray-300 rounded focus:ring-[#3BB4C1]" 
                            />
                            <label htmlFor="permitir_multiples_archivos" className="text-xs font-medium text-gray-600">Permitir subir varios archivos</label>
                          </div>
                        </div>
                      )}
                    </div>


                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Instrucciones Personalizadas (Opcional)</label>
                  <textarea 
                    className="input-style mt-1 min-h-[100px] resize-none" 
                    placeholder="Escribe instrucciones adicionales para el estudiante..."
                    value={assignForm.descripcion_personalizada} 
                    onChange={e => setAssignForm({...assignForm, descripcion_personalizada: e.target.value})} 
                  />
                  <p className="text-[10px] text-gray-400 mt-1 italic">Estas instrucciones se mostrarán al estudiante al realizar la actividad.</p>
                </div>
              </div>

              <button type="submit" className="w-full btn-primary py-3 text-lg mt-4 shadow-lg shadow-[#3BB4C1]/20">
                Asignar Tarea
              </button>
            </form>
          </Modal>
        )}

      {showEvaluateModal && (
        <Modal title="Evaluar Tarea" onClose={() => { setShowEvaluateModal(false); setActividadDetalles(null); }}>
          <div className="space-y-4 max-h-[75vh] overflow-y-auto">
            {loadingDetalles ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3BB4C1]"></div>
              </div>
            ) : actividadDetalles ? (
              <>
                {/* Información de la Actividad */}
                <div className="p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-3 text-lg">{actividadDetalles.titulo}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Estudiante</p>
                      <p className="font-bold text-slate-700">{actividadDetalles.estudiante.nombres} {actividadDetalles.estudiante.apellidos}</p>
                      <p className="text-xs text-slate-500">{actividadDetalles.estudiante.codigo_generado}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Tipo</p>
                      <p className="font-bold text-slate-700 capitalize">{actividadDetalles.tipo}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Estado</p>
                      <StatusBadge status={actividadDetalles.estado} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Fechas</p>
                      <p className="font-bold text-slate-700 text-sm">
                        {new Date(actividadDetalles.fechaEntrega).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Timeline de Completación */}
                {actividadDetalles.fechaCompletada && (
                  <div className="p-4 bg-green-50 rounded-2xl border border-green-200">
                    <p className="text-[10px] font-black text-green-600 uppercase mb-2">Información de Completación</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-green-600 font-bold">Iniciada:</p>
                        <p className="text-green-700">{new Date(actividadDetalles.fechaInicio).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-green-600 font-bold">Completada:</p>
                        <p className="text-green-700">{new Date(actividadDetalles.fechaCompletada).toLocaleString()}</p>
                      </div>
                      {actividadDetalles.tiempoGastado && (
                        <div className="col-span-2">
                          <p className="text-green-600 font-bold">Tiempo dedicado:</p>
                          <p className="text-green-700 font-black">
                            {actividadDetalles.tiempoGastado} minutos
                            {actividadDetalles.tiempoGastado >= 60 && (
                              <span className="text-green-600 ml-2">
                                ({Math.floor(actividadDetalles.tiempoGastado / 60)}h {actividadDetalles.tiempoGastado % 60}m)
                              </span>
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Archivos Subidos */}
                {actividadDetalles.archivos && actividadDetalles.archivos.length > 0 && (
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
                    <p className="text-[10px] font-black text-blue-600 uppercase mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Archivos Subidos ({actividadDetalles.archivos.length})
                    </p>
                    <div className="space-y-2">
                      {actividadDetalles.archivos.map((archivo: any, idx: number) => (
                        <div key={idx} className="p-3 bg-white rounded-xl border border-blue-100 flex items-center justify-between group hover:border-blue-300 transition-all">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-800 text-sm truncate">{archivo.nombre}</p>
                              <p className="text-xs text-slate-500">
                                {(archivo.tamaño / 1024).toFixed(2)} KB · {new Date(archivo.subido).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <a
                            href={archivo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase hover:bg-blue-700 transition-colors flex-shrink-0 ml-2"
                          >
                            Ver
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Puntaje del Estudiante (si aplica) */}
                {actividadDetalles.puntaje !== null && (
                  <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200">
                    <p className="text-[10px] font-black text-purple-600 uppercase mb-2">Puntaje de la Actividad</p>
                    <p className="text-2xl font-black text-purple-700">{actividadDetalles.puntaje} puntos</p>
                  </div>
                )}

                {/* Formulario de Evaluación */}
                <form onSubmit={handleEvaluate} className="space-y-4 pt-4 border-t">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-500" /> Nota (sobre 20)
                    </label>
                    <div className="flex items-center gap-4 mt-2">
                      <input 
                        type="range" 
                        min="0" 
                        max="20" 
                        step="0.5"
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#3BB4C1]" 
                        value={evaluateForm.nota || 0} 
                        onChange={e => setEvaluateForm({...evaluateForm, nota: e.target.value})} 
                      />
                      <div className="w-16 h-12 bg-white rounded-xl border-2 border-[#3BB4C1] flex items-center justify-center">
                        <span className="text-xl font-black text-[#3BB4C1]">{evaluateForm.nota || 0}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Feedback Clínico</label>
                    <textarea 
                      className="input-style mt-2 min-h-[100px]" 
                      placeholder="Escribe tus observaciones clínicas sobre el desempeño del estudiante..." 
                      value={evaluateForm.observacion_clinica} 
                      onChange={e => setEvaluateForm({...evaluateForm, observacion_clinica: e.target.value})} 
                    />
                  </div>

                  <button type="submit" className="w-full btn-primary py-3 text-lg font-bold shadow-lg shadow-[#3BB4C1]/20">
                    Guardar Evaluación
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-8 text-gray-400">
                No se pudo cargar la información de la actividad
              </div>
            )}
          </div>
        </Modal>
      )}

      {showEvaluatePruebaModal && (
        <Modal title="Evaluar Prueba Psicológica" onClose={() => setShowEvaluatePruebaModal(false)}>
          <form onSubmit={handleEvaluatePrueba} className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" /> Calificación de la Prueba (0-20)
              </label>
              <div className="flex items-center gap-4 mt-2">
                <input 
                  type="range" 
                  min="0" 
                  max="20" 
                  step="0.5"
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#3BB4C1]" 
                  value={evaluatePruebaForm.nota || 0} 
                  onChange={e => setEvaluatePruebaForm({...evaluatePruebaForm, nota: e.target.value})} 
                />
                <div className="w-16 h-12 bg-white rounded-xl border-2 border-[#3BB4C1] flex items-center justify-center">
                  <span className="text-xl font-black text-[#3BB4C1]">{evaluatePruebaForm.nota || 0}</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 italic">Esta nota se utilizará para el gráfico de evolución del estudiante.</p>
            <button type="submit" className="w-full btn-primary">Guardar Calificación</button>
          </form>
        </Modal>
      )}

      {showCitaActionModal && (
        <Modal title="Gestionar Cita" onClose={() => setShowCitaActionModal(false)}>
          <form onSubmit={handleCitaAction} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase">Estado de la Cita</label>
              <select className="input-style" value={citaActionForm.estado} onChange={e => setCitaActionForm({...citaActionForm, estado: e.target.value})}>
                <option value="aceptada">Aceptar</option>
                <option value="rechazada">Rechazar</option>
                <option value="reprogramada">Reprogramar</option>
                <option value="completada">Completada / Finalizada</option>
              </select>
            </div>
            
            {citaActionForm.estado === "completada" && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" /> Calificación de la Sesión (0-20)
                </label>
                <div className="flex items-center gap-4 mt-2">
                  <input 
                    type="range" 
                    min="0" 
                    max="20" 
                    step="0.5"
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#3BB4C1]" 
                    value={citaActionForm.calificacion || 0} 
                    onChange={e => setCitaActionForm({...citaActionForm, calificacion: parseFloat(e.target.value)})} 
                  />
                  <div className="w-16 h-12 bg-white rounded-xl border-2 border-[#3BB4C1] flex items-center justify-center">
                    <span className="text-xl font-black text-[#3BB4C1]">{citaActionForm.calificacion || 0}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase">Observación / Feedback</label>
              <textarea className="input-style min-h-[100px]" placeholder="Observaciones del psicólogo..." value={citaActionForm.observacion} onChange={e => setCitaActionForm({...citaActionForm, observacion: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase">Link de Videollamada</label>
              <input type="url" className="input-style" placeholder="Link de Zoom/Meet" value={citaActionForm.zoom_url} onChange={e => setCitaActionForm({...citaActionForm, zoom_url: e.target.value})} />
            </div>

            <button type="submit" className="w-full btn-primary py-3 text-lg mt-4 shadow-lg shadow-[#3BB4C1]/20">Confirmar Cambios</button>
          </form>
        </Modal>
      )}

        {showHistoryModal && (
          <Modal title="Evolución del Estudiante" onClose={() => setShowHistoryModal(false)}>
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
              {studentHistory && studentHistory.chartData && studentHistory.chartData.length > 0 && (
                <div className="h-80 w-full bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#3BB4C1]" /> Gráfico de Evolución Unificado (Escala 0-20)
                  </h4>
                  <ResponsiveContainer width="100%" height="85%">
                    <LineChart data={studentHistory.chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="fecha" fontSize={10} tickMargin={10} />
                      <YAxis fontSize={10} domain={[0, 20]} />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            const detalles = payload[0].payload.detalles || [];
                            return (
                              <div className="bg-white p-4 rounded-xl shadow-2xl border border-slate-100 min-w-[200px]">
                                <p className="text-xs font-black text-slate-400 mb-3 uppercase tracking-[0.1em] border-b pb-2">{label}</p>
                                <div className="space-y-3">
                                  {detalles.map((d: any, index: number) => (
                                    <div key={index} className="flex flex-col gap-1 border-l-4 pl-3" style={{ borderColor: d.color }}>
                                      <span className="text-sm font-black text-slate-800 leading-tight">{d.name}</span>
                                      <div className="flex items-center justify-between mt-1">
                                        <span className="text-xs font-bold text-slate-500 uppercase">Nota:</span>
                                        <span className="text-sm font-black text-[#3BB4C1]">{d.value} <span className="text-[10px] text-slate-400">/20</span></span>
                                      </div>
                                      {d.originalValue !== undefined && d.originalValue !== d.value && (
                                        <div className="flex items-center justify-between text-[10px] bg-slate-50 px-2 py-1 rounded-md">
                                          <span className="text-slate-400 font-bold uppercase">Original:</span>
                                          <span className="text-slate-600 font-black">{d.originalValue}</span>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={50} 
                        wrapperStyle={{ paddingTop: '20px' }}
                        iconType="circle"
                        iconSize={8}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="ansiedad" 
                        name="Ansiedad"
                        stroke="#EF4444" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: "#EF4444", strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 6 }}
                        connectNulls
                      />
                      <Line 
                        type="monotone" 
                        dataKey="actividades" 
                        name="Tareas/Actividades"
                        stroke="#10B981" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: "#10B981", strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 6 }}
                        connectNulls
                      />
                      <Line 
                        type="monotone" 
                        dataKey="pruebas" 
                        name="Pruebas Psicol."
                        stroke="#3B82F6" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: "#3B82F6", strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 6 }}
                        connectNulls
                      />
                      <Line 
                        type="monotone" 
                        dataKey="clinico" 
                        name="Eval. Clínica"
                        stroke="#8B5CF6" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: "#8B5CF6", strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 6 }}
                        connectNulls
                      />
                      <Line 
                        type="monotone" 
                        dataKey="citas" 
                        name="Sesiones"
                        stroke="#F59E0B" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: "#F59E0B", strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 6 }}
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div>
                <h4 className="font-bold flex items-center gap-2 mb-3 text-slate-700">
                  <ClipboardList className="w-4 h-4 text-[#9B8AC4]" /> Tareas y Pruebas Asignadas
                </h4>
                <div className="space-y-2">
                  {studentHistory?.tareas.map(t => (
                    <div key={t.id} className="p-3 bg-white rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-black uppercase ${t.tipo === "prueba" ? "bg-blue-100 text-blue-600" : "bg-purple-100 text-purple-600"}`}>
                          {t.tipo === "prueba" ? <FileText className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                        </span>
                        <div>
                          <p className="font-bold text-slate-700 text-sm">{t.titulo}</p>
                          <p className="text-[10px] text-slate-400">{new Date(t.fecha).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={t.estado} />
                        {t.nota !== null && (
                          <span className="font-black text-[#3BB4C1] text-lg">{t.nota}{t.tipo === "tarea" ? "/20" : ""}</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!studentHistory?.tareas || studentHistory.tareas.length === 0) && (
                    <p className="text-center text-gray-400 italic py-4">No hay tareas ni pruebas asignadas</p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-bold flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4" /> Historial de Tests</h4>
                <div className="max-h-48 overflow-y-auto pr-2 space-y-2">
                  {studentHistory?.tests.map(t => (
                    <div key={t.id} className="text-sm p-3 bg-white rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{new Date(t.created_at).toLocaleDateString()}</span>
                        <span className="text-[10px] uppercase font-black text-slate-400">{new Date(t.created_at).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${nivelAnsiedadColors[t.nivel_ansiedad] || "bg-gray-100"}`}>
                          {t.nivel_ansiedad}
                        </span>
                        <span className="font-black text-[#3BB4C1] text-lg">{t.puntaje_total}</span>
                      </div>
                    </div>
                  ))}
                  {studentHistory?.tests.length === 0 && (
                    <p className="text-center text-gray-400 italic py-4">No hay tests registrados</p>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        )}

      {/* Student Detail Panel */}
      {showStudentDetailPanel && selectedEstudiante && (
        <StudentDetailPanel
          estudiante={selectedEstudiante}
          onClose={() => {
            setShowStudentDetailPanel(false);
            setSelectedEstudiante(null);
          }}
          onActionClick={(action) => {
            // Close the detail panel before opening any action modal
            setShowStudentDetailPanel(false);
            if (action === "asignar-tarea") {
              setAssignForm({ ...assignForm, estudiante_id: selectedEstudiante.id });
              setShowAssignModal(true);
            } else if (action === "crear-prueba") {
              setTestForm({ ...testForm, estudiante_id: selectedEstudiante.id });
              setShowTestModal(true);
            } else if (action === "agendar-cita") {
              setShowEnhancedCitaModal(true);
            } else if (action === "escribir-ficha") {
              setShowFichaModal(true);
            }
          }}
        />
      )}

      {/* Enhanced Appointment Modal */}
      {showEnhancedCitaModal && selectedEstudiante && (
        <EnhancedAppointmentModal
          isOpen={showEnhancedCitaModal}
          estudiante={selectedEstudiante}
          psicologo={profile}
          onClose={() => {
            setShowEnhancedCitaModal(false);
          }}
          onSave={async (citaData) => {
            try {
              const { error } = await supabase
                .from("citas")
                .insert([{
                  estudiante_id: selectedEstudiante.id,
                  psicologo_id: profile?.id,
                  ...citaData,
                  estado: "pendiente",
                  fecha_creacion: new Date().toISOString()
                }]);
              if (error) throw error;
              toast.success("Cita agendada correctamente");
              setShowEnhancedCitaModal(false);
              fetchData();
            } catch (error) {
              toast.error("Error al agendar la cita");
            }
          }}
        />
      )}
    </div>
  );
}

function StatCard({ icon, label, value, bgColor }: any) {
  return (
    <div className={`p-4 rounded-2xl ${bgColor} card-shadow`}>
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <p className="text-xl font-bold">{value}</p>
          <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all border-b-2 whitespace-nowrap ${active ? "text-[#3BB4C1] border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 border-transparent hover:text-gray-700"}`}>
      {icon} {label}
    </button>
  );
}

function ActionIconButton({ onClick, icon, color, bg, title }: any) {
  return (
    <button onClick={onClick} className={`p-2 rounded-xl transition-all ${bg} ${color} hover:scale-110`} title={title}>
      {icon}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    pendiente: "bg-yellow-100 text-yellow-700",
    aceptada: "bg-green-100 text-green-700",
    completada: "bg-blue-100 text-blue-700",
    evaluada: "bg-[#3BB4C1]/10 text-[#3BB4C1]",
    rechazada: "bg-red-100 text-red-700",
    vencida: "bg-red-50 text-red-600",
  };
  return <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${styles[status] || "bg-gray-100"}`}>{status}</span>;
}

function Modal({ children, title, onClose }: any) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
