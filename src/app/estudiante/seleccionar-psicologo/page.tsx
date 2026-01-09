"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Brain, User, CheckCircle, Shuffle } from "lucide-react";

interface Psicologo {
  id: string;
  nombres: string;
  apellidos: string;
  especialidad: string;
  email: string;
}

export default function SeleccionarPsicologoPage() {
  const router = useRouter();
  const supabase = createClient();
  const [psicologos, setPsicologos] = useState<Psicologo[]>([]);
  const [selectedPsicologo, setSelectedPsicologo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    const fetchPsicologos = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nombres, apellidos, especialidad, email")
        .eq("role", "psicologo");

      if (error) {
        toast.error("Error al cargar psicólogos");
        return;
      }

      setPsicologos(data || []);
      setLoading(false);
    };

    fetchPsicologos();
  }, []);

  const handleAssign = async () => {
    if (!selectedPsicologo) {
      toast.error("Por favor selecciona un psicólogo");
      return;
    }

    setAssigning(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Error de autenticación");
      setAssigning(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ psicologo_asignado_id: selectedPsicologo })
      .eq("id", user.id);

    if (error) {
      toast.error("Error al asignar psicólogo");
      setAssigning(false);
      return;
    }

    toast.success("¡Psicólogo asignado exitosamente!");
    router.push("/estudiante/test-inicial");
  };

  const handleRandomAssign = async () => {
    if (psicologos.length === 0) {
      toast.error("No hay psicólogos disponibles");
      return;
    }

    const randomIndex = Math.floor(Math.random() * psicologos.length);
    const randomPsicologo = psicologos[randomIndex];
    setSelectedPsicologo(randomPsicologo.id);

    setAssigning(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Error de autenticación");
      setAssigning(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ psicologo_asignado_id: randomPsicologo.id })
      .eq("id", user.id);

    if (error) {
      toast.error("Error al asignar psicólogo");
      setAssigning(false);
      return;
    }

    toast.success(`Se te asignó a ${randomPsicologo.nombres} ${randomPsicologo.apellidos}`);
    router.push("/estudiante/test-inicial");
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Cargando psicólogos disponibles...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Selecciona tu Psicólogo</h1>
          <p className="text-white/80 text-lg">
            Elige al profesional que te acompañará en tu proceso de bienestar mental
          </p>
        </div>

        {psicologos.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 card-shadow text-center">
            <p className="text-gray-600 mb-4">
              No hay psicólogos disponibles en este momento.
            </p>
            <p className="text-gray-500 text-sm">
              Por favor, intenta más tarde o contacta al administrador.
            </p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {psicologos.map((psicologo) => (
                <div
                  key={psicologo.id}
                  onClick={() => setSelectedPsicologo(psicologo.id)}
                  className={`bg-white rounded-2xl p-6 card-shadow cursor-pointer transition-all duration-300 border-2 ${
                    selectedPsicologo === psicologo.id
                      ? "border-[#3BB4C1] ring-4 ring-[#3BB4C1]/20"
                      : "border-transparent hover:border-[#3BB4C1]/30"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#3BB4C1] to-[#9B8AC4] rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-800">
                          {psicologo.nombres} {psicologo.apellidos}
                        </h3>
                        {selectedPsicologo === psicologo.id && (
                          <CheckCircle className="w-6 h-6 text-[#3BB4C1]" />
                        )}
                      </div>
                      <p className="text-[#3BB4C1] font-medium text-sm mb-2">
                        {psicologo.especialidad || "Psicología General"}
                      </p>
                      <p className="text-gray-500 text-sm">{psicologo.email}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleRandomAssign}
                disabled={assigning}
                className="flex items-center justify-center gap-2 bg-white/20 backdrop-blur text-white font-semibold py-3 px-8 rounded-full hover:bg-white/30 transition-all disabled:opacity-50"
              >
                <Shuffle className="w-5 h-5" />
                Asignar Aleatorio
              </button>
              <button
                onClick={handleAssign}
                disabled={!selectedPsicologo || assigning}
                className="btn-primary disabled:opacity-50"
              >
                {assigning ? "Asignando..." : "Confirmar Selección"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
