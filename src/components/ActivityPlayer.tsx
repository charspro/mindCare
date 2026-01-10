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
  const meshGradients = [
    "bg-[radial-gradient(circle_at_50%_50%,_rgba(224,247,250,1)_0%,_rgba(225,245,254,1)_50%,_rgba(243,229,245,1)_100%)]",
    "bg-[radial-gradient(circle_at_50%_50%,_rgba(243,229,245,1)_0%,_rgba(237,231,246,1)_50%,_rgba(232,245,233,1)_100%)]",
    "bg-[radial-gradient(circle_at_50%_50%,_rgba(232,245,233,1)_0%,_rgba(241,248,233,1)_50%,_rgba(255,243,224,1)_100%)]",
    "bg-[radial-gradient(circle_at_50%_50%,_rgba(255,243,224,1)_0%,_rgba(255,248,225,1)_50%,_rgba(252,228,236,1)_100%)]",
    "bg-[radial-gradient(circle_at_50%_50%,_rgba(252,228,236,1)_0%,_rgba(248,187,208,1)_50%,_rgba(224,247,250,1)_100%)]",
  ];
  
  const [gradient, setGradient] = useState(meshGradients[0]);

  useEffect(() => {
    setGradient(meshGradients[Math.floor(Math.random() * meshGradients.length)]);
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
    <div className={`fixed inset-0 ${gradient} z-[60] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-500`}>
      <div className="bg-white/95 backdrop-blur-sm rounded-[3rem] w-full max-w-6xl h-full max-h-[95vh] overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] flex flex-col border border-white/50 relative">
        {/* Header - Simple and clean as in image */}
        <div className="p-10 pb-6 flex justify-between items-start">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">{titulo}</h2>
            <p className="text-gray-500 text-lg">{descripcion}</p>
          </div>
          <button
            onClick={onClose}
            className="p-3 hover:bg-gray-100 rounded-2xl transition-all text-gray-400 group"
          >
            <X className="w-8 h-8 group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-10 pb-10 space-y-12">
          {/* Instrucciones Section */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-gray-900">Instrucciones</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              {instrucciones || "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla quam velit, vulputate eu pharetra nec, mattis ac neque. Duis vulputate commodo lectus, ac blandit elit tincidunt id. Sed rhoncus, tortor sed eleifend tristique, tortor sed iaculis ipsum quam nec dui."}
            </p>
          </div>

          {/* Actividad Section (Visual matching the image reference) */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Actividad</h3>
            
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Multimedia Area */}
              <div className="relative group">
                <div className="aspect-video bg-[#E5E7EB]/50 rounded-[2rem] flex flex-col items-center justify-center border border-gray-100 shadow-inner overflow-hidden">
                  <div className="text-center p-8">
                    <p className="text-2xl font-semibold text-gray-600 mb-2">
                      Imagen, audio o video
                    </p>
                    <p className="text-xl text-gray-500">
                      Según la actividad
                    </p>
                  </div>

                  {/* Multimedia Controls Overlay (as in Actividades.jpeg) */}
                  <div className="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur rounded-2xl p-4 flex items-center gap-4 shadow-lg border border-white/50">
                    <button className="p-2 bg-gray-900 text-white rounded-xl hover:scale-105 transition-transform">
                      <Play className="w-5 h-5 fill-current" />
                    </button>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full relative">
                      <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-4 h-4 bg-gray-900 rounded-full border-4 border-white shadow-sm" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Music className="w-5 h-5 text-gray-600" />
                      <div className="w-12 h-1 bg-gray-200 rounded-full" />
                    </div>
                    <div className="w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center">
                      <div className="w-2.5 h-2.5 border border-gray-400 rounded-sm" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Interaction Area */}
              <div className="flex flex-col justify-center space-y-8">
                <div className="space-y-4">
                  <p className="text-gray-600 text-lg">
                    Contenido, información o listado de actividades que se debe hacer en la actividad
                  </p>
                  <p className="text-[#3BB4C1] font-bold text-sm underline cursor-pointer hover:text-[#2A9BA7] transition-colors">
                    (USAR ALGUNO DE ESTOS O ALGUNOS MAS; PERO VAN AQUI)
                  </p>
                  <p className="text-gray-500 text-sm italic">
                    Para la interaccion o ingreso de datos del estididado
                  </p>
                </div>
                
                <div className="space-y-6">
                  <input 
                    type="text" 
                    placeholder="Placeholder" 
                    className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-[#3BB4C1]/20 transition-all"
                  />
                  
                  <div className="space-y-2">
                    <div className="relative h-2 bg-gray-100 rounded-full">
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-gray-300 rounded-full shadow-md cursor-pointer" />
                      <div className="absolute left-0 top-0 h-full w-1/2 bg-gray-300 rounded-full" />
                    </div>
                  </div>

                  <div className="flex gap-4">
                     <select className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-200 outline-none appearance-none cursor-pointer">
                        <option>Select</option>
                     </select>
                     <div className="flex items-center gap-2 px-6 bg-gray-50 rounded-xl border border-gray-200 text-gray-500">
                        12px
                        <div className="flex flex-col gap-0.5 ml-2">
                          <div className="w-2 h-2 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-400" />
                          <div className="w-2 h-2 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-400" />
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-10 border-t border-gray-100 flex justify-end gap-6 bg-gray-50/30">
          <button
            onClick={() => setPuntaje(5)}
            className="px-10 py-4 bg-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-300 transition-all shadow-sm"
          >
            Reintentar
          </button>
          <button
            onClick={handleFinish}
            disabled={loading}
            className="px-14 py-4 bg-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-300 transition-all shadow-sm disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Fin actividad"}
          </button>
        </div>
      </div>
    </div>
  );
}
