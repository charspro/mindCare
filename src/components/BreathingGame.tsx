"use client"
import React, { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { motion } from "framer-motion"
import { Pause, Play, Check, RotateCcw, Volume2 } from "lucide-react"

interface Props {
  actividad: any
  asignacionId: string
  onComplete: () => void
}

// Tiempos exactos: 4-7-8 técnica de respiración
const DURATIONS = { inhale: 4000, hold: 7000, exhale: 8000 }

export default function BreathingGame({ asignacionId, onComplete }: Props) {
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale")
  const [cycle, setCycle] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(true)
  const [progress, setProgress] = useState(0)
  const [totalTime, setTotalTime] = useState(0)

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

  useEffect(() => {
    if (!isRunning || cycle >= 5) return

    let cancelled = false
    let animationId: NodeJS.Timeout | null = null

    const runPhase = async (phaseType: "inhale" | "hold" | "exhale") => {
      const duration = phaseType === "inhale" ? DURATIONS.inhale : phaseType === "hold" ? DURATIONS.hold : DURATIONS.exhale
      const startTime = Date.now()

      return new Promise<void>((resolve) => {
        const animate = () => {
          if (cancelled) {
            resolve()
            return
          }
          const elapsed = Date.now() - startTime
          const percent = Math.min((elapsed / duration) * 100, 100)
          setProgress(percent)
          setTotalTime((prev) => prev + 1)

          if (percent < 100) {
            animationId = setTimeout(animate, 30)
          } else {
            resolve()
          }
        }
        animate()
      })
    }

    const breathe = async () => {
      for (let i = cycle; i < 5 && !cancelled; i++) {
        setPhase("inhale")
        setProgress(0)
        await runPhase("inhale")
        if (cancelled) break

        setPhase("hold")
        setProgress(0)
        await runPhase("hold")
        if (cancelled) break

        setPhase("exhale")
        setProgress(0)
        await runPhase("exhale")
        if (cancelled) break

        setCycle(i + 1)
      }
      if (!cancelled) setMessage("completed")
    }

    breathe()

    return () => {
      cancelled = true
      if (animationId) clearTimeout(animationId)
    }
  }, [isRunning, cycle])

  const phaseData = {
    inhale: {
      label: "INHALA",
      desc: "Respira aire por la nariz (4 segundos)",
      color: "from-blue-400 via-blue-500 to-cyan-400",
      scale: 1.5,
      icon: "🌬️",
    },
    hold: {
      label: "MANTÉN",
      desc: "Retén el aire (7 segundos)",
      color: "from-purple-400 via-pink-400 to-purple-500",
      scale: 1.3,
      icon: "🫁",
    },
    exhale: {
      label: "EXHALA",
      desc: "Suelta el aire por la boca (8 segundos)",
      color: "from-green-400 via-emerald-400 to-teal-400",
      scale: 0.8,
      icon: "💨",
    },
  }

  const handleFinish = async () => {
    if (!userId) return
    setSaving(true)
    setIsRunning(false)

    const supabase = createClient()
    const { error } = await supabase
      .from("actividades_asignadas")
      .update({ estado: "completada", observacion_clinica: `Sesión completa: 5 ciclos de técnica 4-7-8. Tiempo total: ${Math.round(totalTime / 1000)}s` })
      .eq("id", asignacionId)
      .eq("estudiante_id", userId)

    setSaving(false)
    if (error) {
      setMessage("error")
      return
    }
    setMessage("success")
    setTimeout(() => onComplete(), 1200)
  }

  const handleReset = () => {
    setCycle(0)
    setPhase("inhale")
    setProgress(0)
    setTotalTime(0)
    setMessage(null)
    setIsRunning(true)
  }

  const durationLabel = {
    inhale: "4 seg",
    hold: "7 seg",
    exhale: "8 seg",
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
      {/* Animated background elements */}
      <motion.div
        className="absolute top-10 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-40 h-40 bg-green-500/10 rounded-full blur-3xl"
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      {/* Header */}
      <div className="mb-6 md:mb-8 text-center z-10 max-w-2xl">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-3"
        >
          Técnica 4-7-8
        </motion.h1>
        <p className="text-blue-200 text-base md:text-lg">Respiración para calmar la ansiedad</p>
      </div>

      {/* Main Breathing Circle */}
      <div className="flex-1 flex items-center justify-center w-full z-10">
        <div className="relative w-full max-w-xs md:max-w-sm aspect-square flex items-center justify-center">
          {/* Outer glow */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-br opacity-20 blur-2xl"
            animate={{
              background: phase === "inhale" 
                ? "linear-gradient(to bottom right, rgba(59, 130, 246, 0.3), rgba(34, 197, 94, 0.1))"
                : phase === "hold"
                ? "linear-gradient(to bottom right, rgba(168, 85, 247, 0.3), rgba(236, 72, 153, 0.2))"
                : "linear-gradient(to bottom right, rgba(34, 197, 94, 0.3), rgba(20, 184, 166, 0.1))",
            }}
            transition={{ duration: 0.5 }}
          />

          {/* Main breathing circle */}
          <motion.div
            className={`absolute inset-8 md:inset-12 rounded-full bg-gradient-to-br shadow-2xl`}
            style={{
              backgroundImage: `linear-gradient(to bottom right, ${
                phase === "inhale"
                  ? "#3B82F6, #06B6D4"
                  : phase === "hold"
                  ? "#A855F7, #EC4899"
                  : "#10B981, #14B8A6"
              })`,
            }}
            animate={{
              scale: phaseData[phase].scale + (progress / 100) * 0.3,
            }}
            transition={{ type: "tween", duration: 0.03 }}
          />

          {/* Progress ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90" style={{ filter: "drop-shadow(0 0 20px rgba(0,0,0,0.3))" }}>
            <defs>
              <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop
                  offset="0%"
                  stopColor={
                    phase === "inhale" ? "#60A5FA" : phase === "hold" ? "#D946EF" : "#10B981"
                  }
                />
                <stop
                  offset="100%"
                  stopColor={
                    phase === "inhale" ? "#06B6D4" : phase === "hold" ? "#EC4899" : "#34D399"
                  }
                />
              </linearGradient>
            </defs>
            <circle
              cx="50%"
              cy="50%"
              r="48%"
              fill="none"
              stroke="url(#ringGradient)"
              strokeWidth="3"
              strokeDasharray={`${(progress / 100) * 301.6} 301.6`}
              style={{ transition: "stroke-dasharray 0.03s linear" }}
              opacity="0.6"
            />
          </svg>

          {/* Center content */}
          <div className="relative z-10 flex flex-col items-center justify-center gap-2 md:gap-4 text-center">
            <motion.div
              animate={{ scale: 1 + progress / 200 }}
              transition={{ duration: 0.03 }}
              className="text-5xl md:text-6xl"
            >
              {phaseData[phase].icon}
            </motion.div>

            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <p className="text-2xl md:text-3xl lg:text-4xl font-black text-white">{phaseData[phase].label}</p>
              <p className="text-sm md:text-base text-white/80 mt-1 font-medium">{phaseData[phase].desc}</p>
            </motion.div>

            {/* Progress Percentage */}
            <motion.div className="text-4xl md:text-5xl font-black text-white/90 mt-2 tabular-nums">
              {Math.round(progress)}%
            </motion.div>

            {/* Time counter */}
            <div className="mt-4 flex gap-4 justify-center">
              <div className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-white">{cycle + 1}</p>
                <p className="text-xs md:text-sm text-white/60">Ciclo</p>
              </div>
              <div className="w-px bg-white/30"></div>
              <div className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-white">5</p>
                <p className="text-xs md:text-sm text-white/60">Total</p>
              </div>
              <div className="w-px bg-white/30"></div>
              <div className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-white">{durationLabel[phase]}</p>
                <p className="text-xs md:text-sm text-white/60">Duración</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 justify-center items-center mb-6 md:mb-8 z-10">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsRunning(!isRunning)}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            isRunning
              ? "bg-amber-500 text-white hover:bg-amber-600"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          {isRunning ? "Pausar" : "Reanudar"}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-slate-600 text-white hover:bg-slate-700 transition-all"
        >
          <RotateCcw className="w-5 h-5" />
          Reiniciar
        </motion.button>

        <motion.button
          whileHover={cycle === 5 ? { scale: 1.05 } : {}}
          whileTap={cycle === 5 ? { scale: 0.95 } : {}}
          disabled={saving || cycle < 5}
          onClick={handleFinish}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            saving || cycle < 5
              ? "bg-slate-600 text-slate-400 cursor-not-allowed"
              : "bg-green-500 text-white hover:bg-green-600 shadow-lg hover:shadow-green-500/50"
          }`}
        >
          <Check className="w-5 h-5" />
          {saving ? "Guardando..." : cycle < 5 ? `${5 - cycle} ciclos` : "Completar"}
        </motion.button>
      </div>

      {/* Status Message */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: message ? 1 : 0, y: message ? 0 : 10 }}
        className="h-8 flex items-center justify-center z-10"
      >
        {message === "completed" && <p className="text-lg font-semibold text-green-300">¡Sesión completada!</p>}
        {message === "success" && <p className="text-lg font-semibold text-green-300 animate-pulse">¡Excelente trabajo! Guardado.</p>}
        {message === "error" && <p className="text-lg font-semibold text-red-400">Error al guardar</p>}
      </motion.div>
    </div>
  )
}
