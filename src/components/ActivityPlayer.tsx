"use client";

import { useState, useEffect } from "react";
import { X, Play, RotateCcw, CheckCircle, Info, Image as ImageIcon, Music, Video, Pause, Upload, Paperclip } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface ActivityPlayerProps {
  titulo: string;
  descripcion: string;
  instrucciones?: string;
  tipo_recurso?: string;
  url_recurso?: string;
  requiere_archivo?: boolean;
  tipos_archivo?: string;
  permitir_multiples_archivos?: boolean;
  onClose: () => void;
  onFinish: (puntaje: number, archivos?: string[]) => void;
}

export function ActivityPlayer({
  titulo,
  descripcion,
  instrucciones,
  tipo_recurso,
  url_recurso,
  requiere_archivo,
  tipos_archivo,
  permitir_multiples_archivos,
  onClose,
  onFinish,
}: ActivityPlayerProps) {
  const [puntaje, setPuntaje] = useState(5);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [archivosSeleccionados, setArchivosSeleccionados] = useState<File[]>([]);
  
  const pastelGradients = [
    "from-[#E0F7FA] to-[#E1F5FE]",
    "from-[#F3E5F5] to-[#EDE7F6]",
    "from-[#E8F5E9] to-[#F1F8E9]",
    "from-[#FFF3E0] to-[#FFF8E1]",
    "from-[#FCE4EC] to-[#F8BBD0]",
  ];
  
  const [gradient, setGradient] = useState(pastelGradients[0]);

  useEffect(() => {
    setGradient(pastelGradients[Math.floor(Math.random() * pastelGradients.length)]);
  }, []);

  const handleFinish = async () => {
    if (requiere_archivo && archivosSeleccionados.length === 0) {
      toast.error("Por favor, sube los archivos solicitados antes de finalizar.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const urls: string[] = [];

      for (const file of archivosSeleccionados) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${Date.now()}_${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("actividades")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("actividades")
          .getPublicUrl(filePath);
        
        urls.push(publicUrl);
      }

      onFinish(puntaje, urls);
    } catch (error: any) {
      toast.error("Error al subir archivos: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (permitir_multiples_archivos) {
        setArchivosSeleccionados(prev => [...prev, ...files]);
      } else {
        setArchivosSeleccionados([files[0]]);
      }
    }
  };

    const renderMedia = () => {
      if (!url_recurso) {
        return (
          <div className="aspect-video bg-gray-100 rounded-3xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200 text-gray-400 p-6 text-center">
            {tipo_recurso === "imagen" && <ImageIcon className="w-16 h-16 mb-4" />}
            {tipo_recurso === "audio" && <Music className="w-16 h-16 mb-4" />}
            {tipo_recurso === "video" && <Video className="w-16 h-16 mb-4" />}
            {!tipo_recurso && <Play className="w-16 h-16 mb-4" />}
            <p className="font-medium text-lg">Sin recurso multimedia disponible</p>
          </div>
        );
      }

      switch (tipo_recurso) {
        case "imagen":
          return (
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg border border-gray-100">
              <img src={url_recurso} alt={titulo} className="w-full h-full object-cover" />
            </div>
          );
        case "video":
          const isYouTube = url_recurso.includes("youtube.com") || url_recurso.includes("youtu.be");
          if (isYouTube) {
            let videoId = "";
            if (url_recurso.includes("v=")) {
              videoId = url_recurso.split("v=")[1].split("&")[0];
            } else if (url_recurso.includes("youtu.be/")) {
              videoId = url_recurso.split("youtu.be/")[1].split("?")[0];
            }
            return (
              <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg border border-gray-100 bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            );
          }
          return (
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg border border-gray-100 bg-black">
              <video src={url_recurso} controls className="w-full h-full" />
            </div>
          );
        case "audio":
        return (
          <div className="aspect-video bg-gradient-to-br from-teal-50 to-sky-50 rounded-3xl flex flex-col items-center justify-center p-8 border border-teal-100 shadow-inner">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-md mb-8 animate-pulse">
               <Music className="w-12 h-12 text-[#3BB4C1]" />
            </div>
            <div className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
               <audio src={url_recurso} controls className="w-full h-10" />
            </div>
          </div>
        );
      default:
        return (
          <div className="aspect-video bg-gray-100 rounded-3xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200 text-gray-400 p-6 text-center">
            <Play className="w-16 h-16 mb-4" />
            <p className="font-medium text-lg">Recurso no compatible</p>
          </div>
        );
    }
  };

  return (
    <div className={`fixed inset-0 bg-gradient-to-br ${gradient} z-[60] flex items-center justify-center p-4 md:p-8 animate-in fade-in zoom-in duration-300`}>
      <div className="bg-white/90 backdrop-blur-md rounded-[2.5rem] w-full max-w-6xl h-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-white">
        {/* Header */}
        <div className="p-8 border-b border-gray-100 flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{titulo}</h2>
            <p className="text-gray-600 italic">{descripcion}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-all text-gray-400"
          >
            <X className="w-8 h-8" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          <div className="grid lg:grid-cols-12 gap-10">
            {/* Media Section */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Play className="w-5 h-5 text-[#3BB4C1]" />
                Visualización
              </h3>
              {renderMedia()}
              
              <div className="bg-teal-50/50 rounded-2xl p-6 border border-teal-100">
                <h4 className="font-bold text-[#3BB4C1] flex items-center gap-2 mb-3">
                  <Info className="w-5 h-5" />
                  Instrucciones específicas
                </h4>
                <p className="text-gray-700 leading-relaxed text-sm">
                  {instrucciones || "Sigue los pasos indicados por tu psicólogo para completar esta actividad. Tómate tu tiempo y busca un lugar tranquilo."}
                </p>
              </div>
            </div>

            {/* Controls & Feedback Section */}
            <div className="lg:col-span-5 flex flex-col gap-8">
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex-1 space-y-8">
                  <h3 className="text-xl font-bold text-gray-800">Registro de Progreso</h3>
                  
                  {requiere_archivo && (
                    <div className="space-y-4 p-6 bg-slate-50 rounded-2xl border border-slate-200 animate-in fade-in slide-in-from-right-4 duration-500">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <Upload className="w-4 h-4 text-[#3BB4C1]" /> Entrega de Archivo
                        </label>
                        <span className="text-[10px] font-bold text-[#3BB4C1] bg-white px-2 py-0.5 rounded-full shadow-sm border border-teal-50">
                          {tipos_archivo ? "Requerido" : "Cualquier formato"}
                        </span>
                      </div>
                      
                      <div className="relative group">
                        <input 
                          type="file" 
                          id="activity-file" 
                          className="hidden" 
                          onChange={handleFileChange} 
                          multiple={permitir_multiples_archivos}
                          accept={tipos_archivo}
                        />
                        <label 
                          htmlFor="activity-file" 
                          className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer bg-white group-hover:border-[#3BB4C1] group-hover:bg-teal-50/30 transition-all"
                        >
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-[#3BB4C1] group-hover:text-white transition-all text-slate-400">
                            <Paperclip className="w-6 h-6" />
                          </div>
                          <p className="text-xs font-bold text-slate-600">Haz clic para seleccionar</p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {permitir_multiples_archivos ? "Puedes subir varios archivos" : "Sube un solo archivo"}
                          </p>
                        </label>
                      </div>

                      {archivosSeleccionados.length > 0 && (
                        <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                          {archivosSeleccionados.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 animate-in slide-in-from-left-2 duration-300">
                              <div className="flex items-center gap-3 overflow-hidden">
                                <Paperclip className="w-4 h-4 text-[#3BB4C1] shrink-0" />
                                <span className="text-xs font-medium text-slate-700 truncate">{file.name}</span>
                              </div>
                              <button 
                                onClick={() => setArchivosSeleccionados(prev => prev.filter((_, i) => i !== idx))}
                                className="p-1 hover:bg-red-50 text-slate-300 hover:text-red-500 rounded-lg transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-10">

                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-gray-500 uppercase tracking-wider">
                      ¿Cómo calificarías tu satisfacción?
                    </label>
                    <div className="relative pt-6">
                      <input 
                        type="range" 
                        min="1" 
                        max="10" 
                        value={puntaje}
                        onChange={(e) => setPuntaje(parseInt(e.target.value))}
                        className="w-full h-3 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#3BB4C1] hover:accent-[#2da1ad] transition-all" 
                      />
                      <div className="flex justify-between text-[10px] font-black text-gray-400 mt-4 uppercase">
                        <span>Poco</span>
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#3BB4C1] text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
                          {puntaje}/10
                        </div>
                        <span>Mucho</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-gray-500 uppercase tracking-wider">
                      Estado al finalizar
                    </label>
                    <div className="flex gap-3">
                      <select className="flex-1 p-4 rounded-2xl border border-gray-200 outline-none text-sm font-medium text-gray-600 focus:border-[#3BB4C1] transition-all bg-gray-50/50">
                        <option>Seleccionar estado</option>
                        <option>Muy relajado</option>
                        <option>Mejor que antes</option>
                        <option>Igual que antes</option>
                        <option>Un poco estresado</option>
                        <option>Necesito hablar con mi psicólogo</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100">
                    <p className="text-xs text-amber-700 font-medium leading-relaxed italic">
                      "Recuerda que no hay respuestas correctas o incorrectas. Este registro ayuda a tu psicólogo a entender mejor tu proceso."
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setPuntaje(5)}
                  className="px-6 py-4 bg-white border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <RotateCcw className="w-5 h-5" />
                  Reintentar
                </button>
                <button
                  onClick={handleFinish}
                  disabled={loading}
                  className="px-6 py-4 bg-gradient-to-r from-[#3BB4C1] to-[#9B8AC4] text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle className="w-5 h-5" />
                  {loading ? "Guardando..." : "Fin actividad"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
