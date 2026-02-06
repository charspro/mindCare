import React from "react";
import {
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Users,
  CheckCircle,
  Clock,
  Zap,
} from "lucide-react";

interface StudentRisk {
  id: string;
  nombres: string;
  apellidos: string;
  codigo: string;
  ansiedad: string;
  progreso: number;
  riskLevel: "CRÍTICO" | "ALTO" | "MEDIO" | "BAJO";
}

interface RiskPanelProps {
  students: StudentRisk[];
  onStudentClick: (id: string) => void;
}

export function RiskAssessmentPanel({ students, onStudentClick }: RiskPanelProps) {
  const criticalStudents = students.filter(s => s.riskLevel === "CRÍTICO");
  const highRiskStudents = students.filter(s => s.riskLevel === "ALTO");

  if (students.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
          Evaluación de Riesgo
        </h3>
        <p className="text-center text-gray-400 italic py-8">
          No hay estudiantes con riesgo identificado
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
      <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-red-500" />
        Estudiantes que Requieren Atención
        {criticalStudents.length > 0 && (
          <span className="ml-auto bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-bold">
            {criticalStudents.length} CRÍTICO
          </span>
        )}
      </h3>

      {/* Estudiantes Críticos */}
      {criticalStudents.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-red-600 uppercase tracking-widest">
            🚨 Intervención Urgente Necesaria
          </p>
          {criticalStudents.map(student => (
            <button
              key={student.id}
              onClick={() => onStudentClick(student.id)}
              className="w-full text-left p-4 bg-red-50 border-2 border-red-200 rounded-2xl hover:border-red-400 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-bold text-red-900">
                    {student.nombres} {student.apellidos}
                  </p>
                  <p className="text-sm text-red-700 mt-1">
                    {student.codigo} • Código: {student.codigo}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <span className="flex items-center gap-1">
                      <TrendingDown className="w-3 h-3 text-red-600" />
                      Sin progreso
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-orange-600" />
                      Ansiedad: {student.ansiedad}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="px-3 py-1 bg-red-600 text-white rounded-full text-[10px] font-bold uppercase">
                    CRÍTICO
                  </span>
                  <span className="text-xs text-red-600 font-bold">
                    Acción inmediata
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Estudiantes Alto Riesgo */}
      {highRiskStudents.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-slate-200">
          <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">
            ⚠️ Seguimiento Necesario
          </p>
          {highRiskStudents.map(student => (
            <button
              key={student.id}
              onClick={() => onStudentClick(student.id)}
              className="w-full text-left p-4 bg-orange-50 border border-orange-200 rounded-2xl hover:border-orange-400 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-bold text-orange-900">
                    {student.nombres} {student.apellidos}
                  </p>
                  <p className="text-sm text-orange-700 mt-1">{student.codigo}</p>
                </div>
                <span className="px-3 py-1 bg-orange-500 text-white rounded-full text-[10px] font-bold uppercase">
                  ALTO
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MetricsCard({
  icon: Icon,
  label,
  value,
  subtext,
  bgColor,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  subtext?: string;
  bgColor?: string;
  trend?: "up" | "down" | "neutral";
}) {
  return (
    <div
      className={`rounded-2xl p-6 border ${
        bgColor || "bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100"
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="text-2xl font-bold text-slate-800">{value}</div>
        {trend === "up" && <TrendingUp className="w-5 h-5 text-green-500" />}
        {trend === "down" && <TrendingDown className="w-5 h-5 text-red-500" />}
      </div>
      <p className="text-sm font-semibold text-slate-600 mb-1">{label}</p>
      {subtext && <p className="text-xs text-slate-400">{subtext}</p>}
    </div>
  );
}

export function QuickActionButton({
  icon: Icon,
  label,
  onClick,
  variant = "primary",
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger";
}) {
  const bgClasses = {
    primary: "bg-[#3BB4C1] hover:bg-[#2A9BA7] text-white",
    secondary: "bg-slate-100 hover:bg-slate-200 text-slate-700",
    danger: "bg-red-100 hover:bg-red-200 text-red-700",
  };

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all shadow-sm hover:shadow-md ${
        bgClasses[variant]
      }`}
    >
      {Icon}
      {label}
    </button>
  );
}
