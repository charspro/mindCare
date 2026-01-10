"use client";

import { useState, useEffect } from "react";
import { X, Play, RotateCcw, CheckCircle, Info, Image as ImageIcon, Music, Video } from "lucide-react";

interface ActivityPlayerProps {
  titulo: string;
  descripcion: string;
  instrucciones?: string;
  tipo_recurso?: string;
  url_recurso?: string;
  onClose: () => void;
  onFinish: (puntaje: number) => void;
}

export function ActivityPlayer({
  titulo,
  descripcion,
  instrucciones,
  tipo_recurso,
  url_recurso,
  onClose,
  onFinish,
}: ActivityPlayerProps) {
  const [puntaje, setPuntaje] = useState(5);
  const [loading, setLoading] = useState(false);

  // Variar colores pastel según el título o tipo para hacerlo "agradable"
  const pastelGradients = [
    "from-[#E0F7FA] to-[#E1F5FE]", // Azul claro
    "from-[#F3E5F5] to-[#EDE7F6]", // Lila
    "from-[#E8F5E9] to-[#F1F8E9]", // Verde suave
    "from-[#FFF3E0] to-[#FFF8E1]", // Naranja suave
    "from-[#FCE4EC] to-[#F8BBD0]", // Rosa suave
  ];
  
  const [gradient, setGradient] = useState(pastelGradients[0]);

  useEffect(() => {
    setGradient(pastelGradients[Math.floor(Math.random() * pastelGradients.length)]);
  }, []);

  const handleFinish = () => {
    setLoading(true);
    // Simular guardado
    setTimeout(() => {
      onFinish(puntaje);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${gradient} z-[60] flex items-center justify-center p-4 md:p-8 animate-in fade-in zoom-in duration-300`}>
      <div className="bg-white/90 backdrop-blur-md rounded-[2.5rem] w-full max-w-5xl h-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-white">
        {/* Header */}
        <div className="p-8 border-b border-gray-100 flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{titulo}</h2>
            <p className="text-gray-600 italic">{descripcion}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
          >
            <X className="w-8 h-8" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Instrucciones Section */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Info className="w-6 h-6 text-[#3BB4C1]" />
              Instrucciones
            </h3>
            <div className="bg-white/50 rounded-2xl p-6 text-gray-700 leading-relaxed shadow-sm border border-gray-50">
              {instrucciones || "Sigue los pasos indicados por tu psicólogo para completar esta actividad. Tómate tu tiempo y busca un lugar tranquilo."}
            </div>
          </div>

          {/* Actividad Section (Visual matching the image reference) */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">Actividad</h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              {/* Multimedia Placeholder */}
              <div className="aspect-video bg-gray-100 rounded-3xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200 text-gray-400 p-6 text-center">
                {tipo_recurso === "imagen" && <ImageIcon className="w-16 h-16 mb-4" />}
                {tipo_recurso === "audio" && <Music className="w-16 h-16 mb-4" />}
                {tipo_recurso === "video" && <Video className="w-16 h-16 mb-4" />}
                {!tipo_recurso && <Play className="w-16 h-16 mb-4" />}
                
                <p className="font-medium text-lg">
                  {url_recurso ? "Cargando recurso..." : "Imagen, audio o video según la actividad"}
                </p>
                {url_recurso && (
                   <p className="text-xs mt-2 break-all opacity-60">{url_recurso}</p>
                )}

                {/* Simulated Controls like in image */}
                <div className="mt-8 w-full max-w-xs bg-white/80 p-3 rounded-full flex items-center gap-3 shadow-sm">
                   <Play className="w-5 h-5 text-[#3BB4C1] fill-[#3BB4C1]" />
                   <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="w-1/3 h-full bg-[#3BB4C1]" />
                   </div>
                   <div className="w-5 h-5 rounded-full border border-gray-300" />
                </div>
              </div>

              {/* Interaction Area */}
              <div className="space-y-6 flex flex-col justify-center">
                <p className="text-gray-600 font-medium">
                  Contenido, información o listado de actividades que se debe hacer en la actividad
                </p>
                
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <p className="text-sm font-bold text-[#3BB4C1] uppercase tracking-wider">
                    Registro de progreso
                  </p>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm text-gray-500 mb-2">Puntaje / Calificación de satisfacción</label>
                      <input 
                        type="range" 
                        min="1" 
                        max="10" 
                        value={puntaje}
                        onChange={(e) => setPuntaje(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#3BB4C1]" 
                      />
                      <div className="flex justify-between text-xs text-gray-400 mt-2">
                        <span>Poco</span>
                        <span className="font-bold text-[#3BB4C1] text-lg">{puntaje}/10</span>
                        <span>Mucho</span>
                      </div>
                    </div>

                    <div className="flex gap-4">
                       <select className="flex-1 p-3 rounded-xl border border-gray-200 outline-none text-sm text-gray-500">
                          <option>Seleccionar estado</option>
                          <option>Muy bien</option>
                          <option>Regular</option>
                          <option>Difícil</option>
                       </select>
                       <div className="flex items-center gap-2 px-4 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-400">
                          12px
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 border-t border-gray-100 flex justify-center gap-6 bg-gray-50/50">
          <button
            onClick={() => setPuntaje(5)}
            className="px-8 py-4 bg-white border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 transition-all flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Reintentar
          </button>
          <button
            onClick={handleFinish}
            disabled={loading}
            className="px-12 py-4 gradient-bg text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <CheckCircle className="w-5 h-5" />
            {loading ? "Guardando..." : "Fin actividad"}
          </button>
        </div>
      </div>
    </div>
  );
}
