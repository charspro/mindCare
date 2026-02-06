import React, { useState } from "react";
import {
  X,
  MapPin,
  Clock,
  User,
  MessageSquare,
  Save,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

interface EnhancedAppointmentModalProps {
  isOpen: boolean;
  estudiante?: any;
  psicologo?: any;
  cita?: any;
  onClose: () => void;
  onSave?: (citaData: any) => Promise<void>;
}

export function EnhancedAppointmentModal({
  isOpen,
  estudiante,
  psicologo,
  cita,
  onClose,
  onSave,
}: EnhancedAppointmentModalProps) {
  const supabase = createClient();
  const [formData, setFormData] = useState({
    fecha: cita?.fecha || "",
    hora: cita?.hora || "",
    lugar: cita?.lugar || "",
    tipo_reunion: cita?.tipo_reunion || "sesion",
    modalidad: cita?.modalidad || "presencial",
    virtual_link: cita?.virtual_link || cita?.zoom_url || "",
    observaciones: cita?.observaciones || "",
    notas_preparacion: cita?.notas_preparacion || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");

      // Validaciones
      if (!formData.fecha) throw new Error("La fecha es requerida");
      if (!formData.hora) throw new Error("La hora es requerida");
      // Modalidad-specific validations
      if (formData.modalidad === "presencial" && !formData.lugar) throw new Error("El lugar es requerido para citas presenciales");
      if (formData.modalidad === "virtual" && (!formData.virtual_link || !formData.virtual_link.includes("http"))) throw new Error("Proporcione un link de videollamada válido para citas virtuales");

      // Si hay función onSave personalizada, usarla
      if (onSave) {
        await onSave(formData);
      } else {
        // Guardar en base de datos
        const citaData = {
          estudiante_id: estudiante?.id,
          psicologo_id: psicologo?.id,
          fecha: formData.fecha,
          hora: formData.hora,
          lugar: formData.lugar,
          virtual_link: formData.virtual_link,
          zoom_url: formData.virtual_link || null,
          tipo_reunion: formData.tipo_reunion,
          modalidad: formData.modalidad,
          observaciones: formData.observaciones,
          notas_preparacion: formData.notas_preparacion,
          estado: "pendiente",
          fecha_creacion: new Date().toISOString(),
        };

        if (cita?.id) {
          // Actualizar
          const { error: updateError } = await supabase
            .from("citas")
            .update(citaData)
            .eq("id", cita.id);
          if (updateError) throw updateError;
        } else {
          // Crear nueva
          const { error: insertError } = await supabase
            .from("citas")
            .insert([citaData]);
          if (insertError) throw insertError;
        }
      }

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] p-6 rounded-t-3xl flex items-start justify-between text-white sticky top-0">
          <div>
            <h2 className="text-2xl font-bold">
              {cita ? "Editar" : "Nueva"} Cita
            </h2>
            {estudiante && (
              <p className="text-white/80 mt-1 flex items-center gap-2">
                <User className="w-4 h-4" />
                {estudiante.nombres}
              </p>
            )}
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
          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 font-semibold">{error}</p>
            </div>
          )}

          {/* Fecha y Hora */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2" />
                Fecha
              </label>
              <input
                type="date"
                name="fecha"
                value={formData.fecha}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Hora
              </label>
              <input
                type="time"
                name="hora"
                value={formData.hora}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
              />
            </div>
          </div>

          {/* Lugar */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              Lugar de la Reunión
            </label>
            <input
              type="text"
              name="lugar"
              value={formData.lugar}
              onChange={handleChange}
              placeholder="Ej: Consultorio A, Zoom, Biblioteca..."
              className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
            />
          </div>

          {/* Tipo de Reunión */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Tipo de Reunión
            </label>
            <select
              name="tipo_reunion"
              value={formData.tipo_reunion}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
            >
              <option value="sesion">Sesión Regular</option>
              <option value="evaluacion">Evaluación Inicial</option>
              <option value="seguimiento">Seguimiento</option>
              <option value="cierre">Cierre de Caso</option>
              <option value="consulta">Consulta Rápida</option>
            </select>
          </div>

          {/* Map preview for presencial/híbrida */}
          {formData.modalidad !== "virtual" && formData.lugar && (
            <div className="rounded-2xl overflow-hidden border border-slate-100">
              <iframe
                title="Mapa"
                src={`https://www.google.com/maps?q=${encodeURIComponent(formData.lugar)}&output=embed`}
                className="w-full h-48"
                loading="lazy"
              />
            </div>
          )}

          {/* Modalidad (Virtual / Presencial / Híbrida) */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Modalidad</label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="modalidad" value="presencial" checked={formData.modalidad === 'presencial'} onChange={handleChange} />
                <span className="text-sm">Presencial</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="modalidad" value="virtual" checked={formData.modalidad === 'virtual'} onChange={handleChange} />
                <span className="text-sm">Virtual</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="modalidad" value="hibrida" checked={formData.modalidad === 'hibrida'} onChange={handleChange} />
                <span className="text-sm">Híbrida</span>
              </label>
            </div>
          </div>

          {/* Virtual link input shown only for virtual modalidad */}
          {formData.modalidad === "virtual" && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Link de Videollamada</label>
              <input
                type="url"
                name="virtual_link"
                value={formData.virtual_link}
                onChange={handleChange}
                placeholder="https://zoom.us/..."
                className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
              />
              <p className="text-xs text-gray-400 italic mt-2">Este enlace se enviará al estudiante cuando usted acepte la cita.</p>
            </div>
          )}

          {/* Observaciones */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Observaciones / Notas de la Cita
            </label>
            <textarea
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              placeholder="Detalles adicionales de la cita..."
              rows={4}
              className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
            />
          </div>

          {/* Notas de Preparación */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Notas de Preparación
            </label>
            <textarea
              name="notas_preparacion"
              value={formData.notas_preparacion}
              onChange={handleChange}
              placeholder="Qué revisar antes de la cita, material a preparar, etc..."
              rows={3}
              className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:border-[#3BB4C1] focus:outline-none"
            />
          </div>

          {/* Información del Estudiante */}
          {estudiante && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl">
              <p className="text-xs font-bold text-blue-600 uppercase mb-3">
                📋 Resumen del Estudiante
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-slate-600">Email</p>
                  <p className="font-semibold text-slate-800">
                    {estudiante.email}
                  </p>
                </div>
                <div>
                  <p className="text-slate-600">Carrera</p>
                  <p className="font-semibold text-slate-800">
                    {estudiante.carrera}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-slate-50 rounded-b-3xl flex justify-end gap-2 sticky bottom-0">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-6 py-2 text-slate-700 font-semibold hover:bg-slate-200 rounded-lg transition disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] text-white font-bold rounded-lg hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? "Guardando..." : "Guardar Cita"}
          </button>
        </div>
      </div>
    </div>
  );
}
