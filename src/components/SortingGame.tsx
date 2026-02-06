"use client"
import React, { useEffect, useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Check, RotateCcw } from "lucide-react"

interface Item {
  id: string
  texto: string
  categoria: string
}

interface Props {
  actividad: any
  asignacionId: string
  onComplete: () => void
}

export default function SortingGame({ actividad, asignacionId, onComplete }: Props) {
  const [userId, setUserId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [pool, setPool] = useState<Item[]>([])
  const [left, setLeft] = useState<Item[]>([])
  const [right, setRight] = useState<Item[]>([])
  const [draggedId, setDraggedId] = useState<string | null>(null)

  useEffect(() => {
    let parsed: any = []
    try {
      parsed = actividad?.instrucciones ? JSON.parse(actividad.instrucciones) : []
    } catch (e) {
      parsed = []
    }
    const mapped = (parsed || []).map((it: any, i: number) => ({
      id: String(i),
      texto: it.texto ?? it.text ?? "",
      categoria: it.categoria ?? "nocontrol",
    }))
    setPool(mapped)
  }, [actividad])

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

  const remaining = useMemo(() => pool.length, [pool])

  const handleDrop = (e: React.DragEvent, target: "control" | "nocontrol") => {
    e.preventDefault()
    const id = e.dataTransfer.getData("text/plain")
    const card = pool.find((it) => it.id === id)
    if (!card) return

    const correct = (card.categoria === "control" && target === "control") || (card.categoria === "nocontrol" && target === "nocontrol")

    if (correct) {
      setMessage("✓ Correcto")
      if (target === "control") setLeft((s) => [...s, card])
      else setRight((s) => [...s, card])
      setTimeout(() => {
        setPool((prev) => prev.filter((p) => p.id !== id))
        setMessage(null)
      }, 300)
    } else {
      setMessage("✗ Intenta de nuevo")
      setTimeout(() => setMessage(null), 1500)
    }
  }

  const allow = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id)
    e.dataTransfer.setData("text/plain", id)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragEnd = () => {
    setDraggedId(null)
  }

  useEffect(() => {
    if (remaining === 0 && pool.length === 0) {
      ;(async () => {
        if (!userId) {
          setMessage("error-auth")
          return
        }
        setSaving(true)
        const supabase = createClient()
        const { error } = await supabase
          .from("actividades_asignadas")
          .update({ estado: "completada", puntaje: 100 })
          .eq("id", asignacionId)
          .eq("estudiante_id", userId)
        setSaving(false)
        if (error) {
          setMessage("error-save")
          return
        }
        setMessage("success")
        setTimeout(() => onComplete(), 1000)
      })()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, pool])

  const handleReset = () => {
    setPool([...left, ...right])
    setLeft([])
    setRight([])
    setMessage(null)
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-slate-100 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-slate-200">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Organizador de Pensamientos</h1>
        <p className="text-slate-600">Clasifica los pensamientos: ¿lo puedes controlar?</p>
      </div>

      {/* Main Grid */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-4 md:gap-6 p-4 md:p-8">
        {/* Left Column: Controllable */}
        <div
          className="flex-1 rounded-2xl bg-white border-4 border-dashed border-green-300 shadow-lg overflow-hidden flex flex-col transition-all"
          onDragOver={allow}
          onDrop={(e) => handleDrop(e, "control")}
        >
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-green-200">
            <h2 className="text-2xl font-bold text-green-700">✓ Puedo Controlar</h2>
            <p className="text-sm text-green-600 mt-1">{left.length} elemento(s)</p>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {left.map((it) => (
              <div key={it.id} className="bg-green-50 border-2 border-green-200 rounded-xl p-4 shadow-sm animate-in fade-in slide-in-from-left-2 duration-300">
                <p className="text-slate-800 font-medium">{it.texto}</p>
              </div>
            ))}
            {left.length === 0 && <p className="text-center text-slate-400 text-sm italic py-8">Arrastra tarjetas aquí</p>}
          </div>
        </div>

        {/* Center: Pool */}
        <div className="w-full md:w-80 rounded-2xl bg-white border-4 border-slate-300 shadow-lg overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-700">Tarjetas</h2>
            <p className="text-sm text-slate-600 mt-1">{pool.length} pendiente(s)</p>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {pool.map((it) => (
              <div
                key={it.id}
                draggable
                onDragStart={(e) => handleDragStart(e, it.id)}
                onDragEnd={handleDragEnd}
                className={`bg-white border-2 border-slate-200 rounded-xl p-4 cursor-grab hover:border-slate-300 transition-all shadow-sm ${
                  draggedId === it.id ? "opacity-50" : ""
                }`}
              >
                <p className="text-slate-800 font-medium text-sm">{it.texto}</p>
              </div>
            ))}
            {pool.length === 0 && <p className="text-center text-slate-400 text-sm italic py-8">¡Todas clasificadas!</p>}
          </div>
        </div>

        {/* Right Column: Uncontrollable */}
        <div
          className="flex-1 rounded-2xl bg-white border-4 border-dashed border-blue-300 shadow-lg overflow-hidden flex flex-col transition-all"
          onDragOver={allow}
          onDrop={(e) => handleDrop(e, "nocontrol")}
        >
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4 border-b border-blue-200">
            <h2 className="text-2xl font-bold text-blue-700">✗ Fuera de mi Control</h2>
            <p className="text-sm text-blue-600 mt-1">{right.length} elemento(s)</p>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {right.map((it) => (
              <div key={it.id} className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 shadow-sm animate-in fade-in slide-in-from-right-2 duration-300">
                <p className="text-slate-800 font-medium">{it.texto}</p>
              </div>
            ))}
            {right.length === 0 && <p className="text-center text-slate-400 text-sm italic py-8">Arrastra tarjetas aquí</p>}
          </div>
        </div>
      </div>

      {/* Footer with Controls */}
      <div className="border-t border-slate-200 bg-white p-4 md:p-6 flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="h-8">
            {message === "✓ Correcto" && <p className="text-lg font-semibold text-green-600 animate-bounce">✓ ¡Excelente!</p>}
            {message === "✗ Intenta de nuevo" && <p className="text-lg font-semibold text-amber-600">Intenta de nuevo</p>}
            {message === "success" && <p className="text-lg font-semibold text-green-600 animate-pulse">¡Completado!</p>}
            {message === "error-save" && <p className="text-lg font-semibold text-red-600">Error al guardar</p>}
            {saving && <p className="text-lg font-semibold text-slate-600">Guardando...</p>}
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-slate-200 text-slate-700 hover:bg-slate-300 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            Reiniciar
          </button>
          <button
            disabled={saving || pool.length > 0}
            onClick={() => {}}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              pool.length === 0
                ? "bg-green-500 text-white hover:bg-green-600 shadow-lg"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Check className="w-5 h-5" />
            {pool.length === 0 ? "Completado" : `${pool.length} pendiente(s)`}
          </button>
        </div>
      </div>
    </div>
  )
}
