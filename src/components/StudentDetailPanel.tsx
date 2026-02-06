import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  AlertTriangle,
  TrendingUp,
  CheckCircle,
  Clock,
  BarChart3,
  Mail,
  Phone,
  MessageSquare,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface StudentPanelProps {
  estudiante: any;
  onClose: () => void;
  onActionClick?: (action: string) => void;
}

export function StudentDetailPanel({
  estudiante,
  onClose,
  onActionClick,
}: StudentPanelProps) {
  const supabase = createClient();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentStats();
  }, [estudiante.id]);

  const loadStudentStats = async () => {
    try {
      // Obtener tareas
      const { data: tareasData } = await supabase
        .from("actividades_asignadas")
        .select("*")
        .eq("estudiante_id", estudiante.id);

      // Obtener pruebas
      const { data: pruebasData } = await supabase
        .from("pruebas_asignadas")
        .select("*")
        .eq("estudiante_id", estudiante.id);

      // Obtener citas
      const { data: citasData } = await supabase
        .from("citas")
        .select("*")
        .eq("estudiante_id", estudiante.id);

      // Obtener fichas
      const { data: fichasData } = await supabase
        .from("fichas_psicologicas")
        .select("*")
        .eq("estudiante_id", estudiante.id);

      const tareasPendientes = tareasData?.filter(t => t.estado === "pendiente").length || 0;
      const tareasCompletadas = tareasData?.filter(t => t.estado === "completada").length || 0;
      const pruebasCompletadas = pruebasData?.filter(p => p.completada).length || 0;
      const citasAceptadas = citasData?.filter(c => c.estado === "aceptada").length || 0;

      setStats({
        tareasPendientes,
        tareasCompletadas,
        pruebasCompletadas,
        citasAceptadas,
        totalFichas: fichasData?.length || 0,
        progresoGlobal:
          estudiante.estado_actual - estudiante.estado_inicial || 0,
      });
    } catch (error) {
      console.error("Error loading student stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]">
        <div className="bg-white rounded-3xl p-8 w-full max-w-2xl animate-spin">
          Cargando...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] p-6 rounded-t-3xl flex items-start justify-between text-white">
          <div>
            <h2 className="text-2xl font-bold">
              {estudiante.nombres} {estudiante.apellidos}
            </h2>
            <p className="text-white/80 mt-1">
              Código: {estudiante.codigo_generado}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Información Base */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">
                Email
              </p>
              <p className="font-semibold text-slate-800 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#3BB4C1]" />
                {estudiante.email}
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">
                Carrera
              </p>
              <p className="font-semibold text-slate-800">
                {estudiante.carrera}
              </p>
            </div>
          </div>

          {/* Nivel de Ansiedad */}
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl">
            <p className="text-xs font-bold text-orange-600 uppercase mb-2">
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Nivel de Ansiedad Inicial
            </p>
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold text-orange-900 capitalize">
                {estudiante.nivel_ansiedad_inicial}
              </p>
              <span className="px-3 py-1 bg-orange-200 text-orange-900 rounded-full text-sm font-bold">
                Test Inicial: {estudiante.test_inicial_completado ? "✓" : "✗"}
              </span>
            </div>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <StatBox
              icon={CheckCircle}
              label="Tareas"
              value={stats?.tareasCompletadas || 0}
              subtext={`${stats?.tareasPendientes || 0} pendientes`}
              color="green"
            />
            <StatBox
              icon={FileText}
              label="Pruebas"
              value={stats?.pruebasCompletadas || 0}
              color="blue"
            />
            <StatBox
              icon={Clock}
              label="Citas"
              value={stats?.citasAceptadas || 0}
              color="purple"
            />
            <StatBox
              icon={BarChart3}
              label="Fichas"
              value={stats?.totalFichas || 0}
              color="indigo"
            />
            <StatBox
              icon={TrendingUp}
              label="Progreso"
              value={`${Math.round(stats?.progresoGlobal || 0)}`}
              subtext="puntos"
              color={stats?.progresoGlobal > 0 ? "green" : "red"}
            />
          </div>

          {/* Acciones Rápidas */}
          <div className="border-t pt-6">
            <p className="text-xs font-bold text-slate-500 uppercase mb-3">
              Acciones Disponibles
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onActionClick?.("asignar-tarea")}
                className="p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-semibold text-sm transition"
              >
                📋 Asignar Tarea
              </button>
              <button
                onClick={() => onActionClick?.("crear-prueba")}
                className="p-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl font-semibold text-sm transition"
              >
                🧪 Crear Prueba
              </button>
              <button
                onClick={() => onActionClick?.("agendar-cita")}
                className="p-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-xl font-semibold text-sm transition"
              >
                📅 Agendar Cita
              </button>
              <button
                onClick={() => onActionClick?.("escribir-ficha")}
                className="p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-semibold text-sm transition"
              >
                📝 Escribir Ficha
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-slate-50 rounded-b-3xl flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 font-semibold hover:bg-slate-200 rounded-lg transition"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

function StatBox({
  icon: Icon,
  label,
  value,
  subtext,
  color,
}: {
  icon: any;
  label: string;
  value: number | string;
  subtext?: string;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    green: "bg-green-50 border-green-200 text-green-700",
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    purple: "bg-purple-50 border-purple-200 text-purple-700",
    indigo: "bg-indigo-50 border-indigo-200 text-indigo-700",
    red: "bg-red-50 border-red-200 text-red-700",
  };

  return (
    <div className={`p-4 border rounded-2xl ${colorMap[color]}`}>
      <Icon className="w-4 h-4 mb-2" />
      <p className="text-xs font-bold opacity-75 mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {subtext && <p className="text-[10px] opacity-60 mt-1">{subtext}</p>}
    </div>
  );
}
