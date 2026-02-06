import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Clock, MapPin, AlertCircle } from "lucide-react";
import {
  getCalendarDaysInMonth,
  getMonthName,
  getDayName,
} from "@/lib/psicologo-utils";

interface CitaCalendario {
  id: string;
  fecha: string;
  hora: string;
  estudiante: string;
  estado: "pendiente" | "aceptada" | "rechazada" | "reprogramada";
  lugar?: string;
  observaciones?: string;
}

interface CalendarProps {
  citas: CitaCalendario[];
  onDateSelect: (date: Date) => void;
  onCitaClick: (cita: CitaCalendario) => void;
}

export function PsicologoCalendar({
  citas,
  onDateSelect,
  onCitaClick,
}: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = getCalendarDaysInMonth(year, month);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDateClick = (day: number | null) => {
    if (day === null) return;
    const date = new Date(year, month, day);
    setSelectedDate(date);
    onDateSelect(date);
  };

  const getCitasForDate = (day: number | null): CitaCalendario[] => {
    if (!day) return [];
    const date = new Date(year, month, day);
    const dateStr = date.toISOString().split("T")[0];
    return citas.filter(c => c.fecha === dateStr);
  };

  const pendingCitas = citas.filter(c => c.estado === "pendiente");
  const upcomingCitas = citas.filter(
    c =>
      c.estado === "aceptada" &&
      new Date(c.fecha + "T" + c.hora) > new Date()
  );

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
      <div>
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#3BB4C1]" />
          Calendario de Citas
        </h3>

        {/* Alertas */}
        {pendingCitas.length > 0 && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-yellow-900">
                {pendingCitas.length} solicitudes de cita pendientes
              </p>
              <p className="text-sm text-yellow-800 mt-1">
                Revísalas abajo para aceptarlas o reprogramarlas
              </p>
            </div>
          </div>
        )}

        {/* Calendario */}
        <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handlePrevMonth}
              className="p-2 hover:bg-white rounded-lg transition"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>

            <h4 className="font-bold text-slate-800">
              {getMonthName(month)} {year}
            </h4>

            <button
              onClick={handleNextMonth}
              className="p-2 hover:bg-white rounded-lg transition"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          {/* Days header */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {[0, 1, 2, 3, 4, 5, 6].map(i => (
              <div
                key={i}
                className="text-center text-xs font-bold text-slate-500 py-2"
              >
                {getDayName(i)}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-2">
            {days.map((day, idx) => {
              const citasHoy = getCitasForDate(day);
              const isPending = citasHoy.some(c => c.estado === "pendiente");
              const isSelected =
                selectedDate &&
                day &&
                selectedDate.getDate() === day &&
                selectedDate.getMonth() === month &&
                selectedDate.getFullYear() === year;

              return (
                <button
                  key={idx}
                  onClick={() => handleDateClick(day)}
                  disabled={!day}
                  className={`
                    aspect-square rounded-lg text-sm font-semibold transition-all
                    ${!day ? "invisible" : ""}
                    ${
                      isSelected
                        ? "bg-[#3BB4C1] text-white shadow-lg"
                        : "bg-white text-slate-700 hover:bg-slate-100"
                    }
                    ${isPending ? "ring-2 ring-yellow-400" : ""}
                    ${citasHoy.length > 0 && !isPending ? "ring-2 ring-green-400" : ""}
                  `}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    {day}
                    {citasHoy.length > 0 && (
                      <div className="text-[10px] mt-1">
                        {citasHoy.length > 0 && "●"}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Citas Pendientes */}
      {pendingCitas.length > 0 && (
        <div>
          <h4 className="font-bold text-yellow-900 mb-3 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Solicitudes Pendientes ({pendingCitas.length})
          </h4>
          <div className="space-y-2">
            {pendingCitas.map(cita => (
              <button
                key={cita.id}
                onClick={() => onCitaClick(cita)}
                className="w-full text-left p-4 bg-yellow-50 border border-yellow-200 rounded-2xl hover:border-yellow-400 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-yellow-900">{cita.estudiante}</p>
                    <p className="text-sm text-yellow-800 mt-1">
                      {cita.fecha} a las {cita.hora}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-yellow-500 text-white rounded-full text-xs font-bold">
                    REVISAR
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Citas Próximas */}
      {upcomingCitas.length > 0 && (
        <div>
          <h4 className="font-bold text-slate-800 mb-3 text-sm flex items-center gap-2">
            <Clock className="w-4 h-4 text-green-600" />
            Próximas Citas ({upcomingCitas.length})
          </h4>
          <div className="space-y-2">
            {upcomingCitas.slice(0, 3).map(cita => (
              <div
                key={cita.id}
                className="p-4 bg-green-50 border border-green-200 rounded-2xl"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-green-900">{cita.estudiante}</p>
                    <p className="text-sm text-green-800 mt-1">
                      {cita.fecha} a las {cita.hora}
                    </p>
                    {cita.lugar && (
                      <p className="text-sm text-green-700 mt-2 flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        {cita.lugar}
                      </p>
                    )}
                  </div>
                  <span className="px-3 py-1 bg-green-600 text-white rounded-full text-xs font-bold">
                    CONFIRMADA
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
