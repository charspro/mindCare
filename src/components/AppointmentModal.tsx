"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Calendar, Clock, Send, X } from "lucide-react";

interface AppointmentModalProps {
  psicologoId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function AppointmentModal({ psicologoId, onClose, onSuccess }: AppointmentModalProps) {
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("citas").insert({
      estudiante_id: user.id,
      psicologo_id: psicologoId,
      fecha,
      hora,
      estado: "pendiente"
    });

    if (error) {
      toast.error("Error al solicitar la cita");
      console.error(error);
    } else {
      toast.success("Solicitud de cita enviada correctamente");
      onSuccess();
      onClose();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-[#3BB4C1]/10 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] border border-white">
        <div className="bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] p-8 text-white flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold">Solicitar Cita</h3>
            <p className="text-white/70 text-sm mt-1">Elige un horario para tu sesión</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2 px-1">
              <Calendar className="w-4 h-4 text-[#3BB4C1]" />
              Fecha sugerida
            </label>
            <input
              type="date"
              required
              min={new Date().toISOString().split("T")[0]}
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-[#3BB4C1]/20 focus:bg-white outline-none transition-all font-medium text-gray-700"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2 px-1">
              <Clock className="w-4 h-4 text-[#3BB4C1]" />
              Hora sugerida
            </label>
            <input
              type="time"
              required
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-[#3BB4C1]/20 focus:bg-white outline-none transition-all font-medium text-gray-700"
            />
          </div>

          <div className="p-4 bg-yellow-50 rounded-2xl flex items-start gap-3">
            <Info className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-700 font-medium leading-relaxed">
              El psicólogo revisará tu solicitud y podrá aceptarla o sugerir un nuevo horario según su disponibilidad.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#3BB4C1] to-[#2A9BA7] text-white font-bold py-4 rounded-2xl shadow-lg shadow-[#3BB4C1]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? "Enviando..." : (
              <>
                <Send className="w-5 h-5" />
                Enviar Solicitud
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
