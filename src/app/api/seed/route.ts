import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST() {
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

  const results = [];

  for (const user of testUsers) {
    const { data: existingUsers } = await supabase
      .from("profiles")
      .select("email")
      .eq("email", user.email);

    if (existingUsers && existingUsers.length > 0) {
      results.push({ email: user.email, status: "already exists" });
      continue;
    }

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    });

    if (authError) {
      results.push({ email: user.email, status: "auth error", error: authError.message });
      continue;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        email: user.email,
        ...user.profile,
      });

      if (profileError) {
        results.push({ email: user.email, status: "profile error", error: profileError.message });
      } else {
        results.push({ email: user.email, status: "created" });
      }
    }
  }

  return NextResponse.json({ results });
}
