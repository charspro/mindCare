import React from "react"
import { createClient } from "@/lib/supabase/server"
import ActivityRenderer from "@/components/ActivityRenderer"

interface Params {
  params: { id: string }
}

export default async function AsignacionPage({ params }: Params) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("actividades_asignadas")
    .select("*, actividad:actividad_id(*)")
    .eq("id", params.id)
    .single()

  if (!data || !data.actividad) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-slate-50">
        <div className="p-8 bg-white rounded-xl shadow-lg text-center space-y-4">
          <p className="text-xl font-semibold text-slate-700">❌ Actividad no encontrada</p>
          <p className="text-sm text-slate-500">ID de asignación: {params.id}</p>
          <p className="text-xs text-slate-400">Por favor, contacta a tu psicólogo</p>
        </div>
      </div>
    )
  }

  const asignacion = {
    id: data.id,
    estudiante_id: data.estudiante_id,
    estado: data.estado,
  }

  const actividad = data.actividad || null

  // Para juegos: full screen sin padding
  // Para recursos: con scroll si es necesario
  const isGame = actividad?.tipo === "juego_respiracion" || actividad?.tipo === "juego_clasificacion"

  return (
    <div className={isGame ? "w-full h-screen overflow-hidden" : "w-full min-h-screen"}>
      <ActivityRenderer actividad={actividad} asignacion={asignacion} />
    </div>
  )
}

