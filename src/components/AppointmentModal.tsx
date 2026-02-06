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
  const [modalidad, setModalidad] = useState("presencial");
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
      modalidad,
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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden">
        <div className="gradient-bg p-6 text-white flex justify-between items-center">
          <h3 className="text-xl font-bold">Solicitar Cita</h3>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#3BB4C1]" />
              Fecha sugerida
            </label>
            <input
              type="date"
              required
              min={new Date().toISOString().split("T")[0]}
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3BB4C1] outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#3BB4C1]" />
              Hora sugerida
            </label>
            <input
              type="time"
              required
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3BB4C1] outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Modalidad</label>
            <div className="flex items-center gap-3 mt-2">
              <label className="inline-flex items-center gap-2"><input type="radio" name="modalidad" value="presencial" checked={modalidad === 'presencial'} onChange={() => setModalidad('presencial')} /> <span>Presencial</span></label>
              <label className="inline-flex items-center gap-2"><input type="radio" name="modalidad" value="virtual" checked={modalidad === 'virtual'} onChange={() => setModalidad('virtual')} /> <span>Virtual</span></label>
              <label className="inline-flex items-center gap-2"><input type="radio" name="modalidad" value="hibrida" checked={modalidad === 'hibrida'} onChange={() => setModalidad('hibrida')} /> <span>Híbrida</span></label>
            </div>
            <p className="text-xs text-gray-400 italic mt-2">Solo solicita modalidad; si el psicólogo acepta modalidad virtual, él/ella proporcionará el enlace de videollamada.</p>
          </div>

          <p className="text-xs text-gray-500 italic">
            * El psicólogo recibirá tu solicitud y podrá aceptarla o sugerir un cambio de horario.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-bg text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? "Enviando..." : (
              <>
                <Send className="w-4 h-4" />
                Enviar Solicitud
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
