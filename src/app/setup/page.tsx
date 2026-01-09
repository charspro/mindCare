"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Brain, Loader } from "lucide-react";
import Link from "next/link";

export default function SetupPage() {
  const supabase = createClient();
  const [status, setStatus] = useState<"loading" | "creating" | "done" | "error">("loading");
  const [results, setResults] = useState<Array<{ email: string; status: string }>>([]);

  useEffect(() => {
    const createTestUsers = async () => {
      setStatus("creating");
      const testUsers = [
        {
          email: "admin@ansiedad.com",
          password: "adminpassword",
          profile: {
            role: "admin",
            nombres: "Admin",
            apellidos: "Sistema",
            codigo_generado: "ADM-000001",
          },
        },
        {
          email: "dr.lopez@espe.edu.ec",
          password: "Psicologo123",
          profile: {
            role: "psicologo",
            nombres: "María",
            apellidos: "López",
            codigo_generado: "PSI-000001",
            especialidad: "Psicología Clínica",
          },
        },
        {
          email: "estudiante@espe.edu.ec",
          password: "Estudiante123",
          profile: {
            role: "estudiante",
            nombres: "Juan",
            apellidos: "Pérez",
            codigo_generado: "EST-000001",
            carrera: "Ingeniería en Software",
            cedula: "1712345678",
          },
        },
      ];

      const resultsArray: Array<{ email: string; status: string }> = [];

      for (const user of testUsers) {
        const { data: existingUsers } = await supabase
          .from("profiles")
          .select("email")
          .eq("email", user.email);

        if (existingUsers && existingUsers.length > 0) {
          resultsArray.push({ email: user.email, status: "Ya existe" });
          continue;
        }

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: user.email,
          password: user.password,
        });

        if (authError) {
          resultsArray.push({ email: user.email, status: `Error: ${authError.message}` });
          continue;
        }

        if (authData.user) {
          const { error: profileError } = await supabase.from("profiles").insert({
            id: authData.user.id,
            email: user.email,
            ...user.profile,
          });

          if (profileError) {
            resultsArray.push({ email: user.email, status: `Error perfil: ${profileError.message}` });
          } else {
            resultsArray.push({ email: user.email, status: "Creado exitosamente" });
          }
        }
      }

      setResults(resultsArray);
      setStatus("done");
      await supabase.auth.signOut();
    };

    createTestUsers();
  }, []);

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-lg w-full card-shadow">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#3BB4C1]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-[#3BB4C1]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Configuración MindCare</h1>
          <p className="text-gray-500">Creando usuarios de prueba...</p>
        </div>

        {status === "creating" && (
          <div className="text-center py-8">
            <Loader className="w-12 h-12 text-[#3BB4C1] animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Creando usuarios de prueba...</p>
          </div>
        )}

        {status === "done" && (
          <div className="space-y-4">
            {results.map((result, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">{result.email}</span>
                <span className={`text-sm ${result.status.includes("Error") ? "text-red-500" : "text-green-500"}`}>
                  {result.status}
                </span>
              </div>
            ))}

            <div className="mt-8 p-4 bg-[#3BB4C1]/10 rounded-xl">
              <h3 className="font-semibold text-gray-800 mb-3">Credenciales de prueba:</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Admin:</strong> admin@ansiedad.com / adminpassword</p>
                <p><strong>Psicólogo:</strong> dr.lopez@espe.edu.ec / Psicologo123</p>
                <p><strong>Estudiante:</strong> estudiante@espe.edu.ec / Estudiante123</p>
              </div>
            </div>

            <Link href="/auth" className="block w-full btn-primary text-center mt-6">
              Ir a Iniciar Sesión
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
