"use client"
import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import BreathingGame from "./BreathingGame"
import SortingGame from "./SortingGame"
import { ActivityPlayer } from "./ActivityPlayer"

interface Props {
  actividad: any
  asignacion: any
}

export default function ActivityRenderer({ actividad, asignacion }: Props) {
  const router = useRouter()
  const [showPlayer, setShowPlayer] = useState(false)

  const onComplete = () => {
    try {
      router.push("/estudiante")
    } catch (e) {
      console.log("navigate failed", e)
      if (typeof window !== "undefined") window.location.reload()
    }
  }

  const handleFinishActivity = async (puntaje: number, archivos?: string[]) => {
    const supabase = createClient()
    const { data: user } = await supabase.auth.getUser()

    if (user?.id) {
      await supabase
        .from("actividades_asignadas")
        .update({
          estado: "completada",
          puntaje,
          fecha_completada: new Date().toISOString(),
          archivos_subidos: archivos || [],
        })
        .eq("id", asignacion.id)
        .eq("estudiante_id", user.id)
    }

    onComplete()
  }

  if (!actividad) return null

  // Juegos interactivos → Full screen immersive
  if (actividad.tipo === "juego_respiracion") {
    return (
      <BreathingGame actividad={actividad} asignacionId={asignacion.id} onComplete={onComplete} />
    )
  }

  if (actividad.tipo === "juego_clasificacion") {
    return (
      <SortingGame actividad={actividad} asignacionId={asignacion.id} onComplete={onComplete} />
    )
  }

  // Actividades con recursos (videos, PDFs, textos, etc.)
  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-50 to-blue-50 overflow-auto">
      <ActivityPlayer
        titulo={actividad.titulo}
        descripcion={actividad.descripcion}
        instrucciones={actividad.instrucciones}
        tipo_recurso={actividad.tipo_recurso}
        url_recurso={actividad.url_recurso}
        requiere_archivo={actividad.requiere_archivo}
        tipos_archivo={actividad.tipos_archivo}
        permitir_multiples_archivos={actividad.permitir_multiples_archivos}
        onClose={onComplete}
        onFinish={handleFinishActivity}
      />
    </div>
  )
}
