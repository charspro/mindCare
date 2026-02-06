"use client"
import React, { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { motion } from "framer-motion"
import { FileText, Video, Image, Download, Check, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

interface Props {
  actividad: any
  asignacionId: string
  onComplete: () => void
}

export default function TextActivity({ actividad, asignacionId, onComplete }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const supabase = createClient()
      const { data } = await supabase.auth.getUser()
      if (mounted) setUserId(data?.user?.id ?? null)
    })()
    return () => {
      mounted = false
    }
  }, [])

  let parsedInstrucciones: any = null
  try {
    parsedInstrucciones = actividad?.instrucciones ? JSON.parse(actividad.instrucciones) : null
  } catch (e) {
    parsedInstrucciones = actividad?.instrucciones ?? null
  }

  const getResourceIcon = () => {
    const tipo = actividad?.tipo_recurso?.toLowerCase() || ""
    if (tipo.includes("video")) return <Video className="w-6 h-6" />
    if (tipo.includes("pdf") || tipo.includes("document")) return <FileText className="w-6 h-6" />
    if (tipo.includes("image")) return <Image className="w-6 h-6" />
    return <Download className="w-6 h-6" />
  }

  const handleComplete = async () => {
    if (!userId) return
    setSaving(true)
    setMessage(null)

    const supabase = createClient()
    const { error } = await supabase
      .from("actividades_asignadas")
      .update({
        estado: "completada",
        observacion_clinica: `Actividad completada: ${actividad?.titulo}`,
        puntaje: 100,
      })
      .eq("id", asignacionId)
      .eq("estudiante_id", userId)

    setSaving(false)
    if (error) {
      setMessage("error")
      console.error(error)
      return
    }
    setMessage("success")
    setTimeout(() => onComplete(), 1200)
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200 p-4 md:p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push("/estudiante")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition-all font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver
          </motion.button>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">{actividad?.titulo}</h1>
          <div className="w-12" />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Descripción */}
          {actividad?.descripcion && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <p className="text-slate-700 text-lg leading-relaxed">{actividad.descripcion}</p>
            </div>
          )}

          {/* Recurso (Video, PDF, Imagen, etc.) */}
          {actividad?.url_recurso && (
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-white rounded-xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="text-blue-500">{getResourceIcon()}</div>
                <h3 className="text-lg font-semibold text-slate-800">Recurso</h3>
              </div>

              {/* Preview según tipo */}
              {actividad.tipo_recurso?.toLowerCase().includes("video") && (
                <div className="mt-4 bg-slate-900 rounded-lg overflow-hidden aspect-video">
                  <iframe
                    className="w-full h-full"
                    src={actividad.url_recurso}
                    title={actividad.titulo}
                    allowFullScreen
                  />
                </div>
              )}

              {actividad.tipo_recurso?.toLowerCase().includes("image") && (
                <div className="mt-4 rounded-lg overflow-hidden max-h-96">
                  <img src={actividad.url_recurso} alt={actividad.titulo} className="w-full h-auto object-cover" />
                </div>
              )}

              {!actividad.tipo_recurso?.toLowerCase().includes("video") &&
                !actividad.tipo_recurso?.toLowerCase().includes("image") && (
                  <a
                    href={actividad.url_recurso}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-semibold"
                  >
                    <Download className="w-5 h-5" />
                    Descargar Recurso
                  </a>
                )}
            </motion.div>
          )}

          {/* Instrucciones */}
          {parsedInstrucciones && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Instrucciones</h3>
              <div className="prose max-w-none text-slate-700">
                {typeof parsedInstrucciones === "string" && <p className="whitespace-pre-wrap">{parsedInstrucciones}</p>}
                {parsedInstrucciones && typeof parsedInstrucciones === "object" && (
                  <pre className="whitespace-pre-wrap font-mono text-sm bg-slate-50 p-4 rounded-lg overflow-x-auto">
                    {JSON.stringify(parsedInstrucciones, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          )}

          {actividad?.instrucciones && !parsedInstrucciones && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Instrucciones</h3>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{actividad.instrucciones}</p>
            </div>
          )}

          {/* Duración */}
          {actividad?.duracion_minutos && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 flex items-center gap-3">
              <div className="text-blue-600 font-semibold text-lg">⏱️</div>
              <p className="text-blue-900">Tiempo estimado: <span className="font-bold">{actividad.duracion_minutos} minutos</span></p>
            </div>
          )}

          {/* Status Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: message ? 1 : 0 }}
            className="h-8 flex items-center justify-center"
          >
            {message === "success" && (
              <p className="text-lg font-semibold text-green-600 animate-pulse">✓ Actividad completada y guardada</p>
            )}
            {message === "error" && <p className="text-lg font-semibold text-red-600">✗ Error al guardar</p>}
          </motion.div>

          {/* Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={saving}
            onClick={handleComplete}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
              saving
                ? "bg-slate-300 text-slate-600 cursor-not-allowed"
                : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg hover:shadow-green-500/50"
            }`}
          >
            <Check className="w-6 h-6" />
            {saving ? "Guardando..." : "Marcar como Completado"}
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}
