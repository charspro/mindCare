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
        is_verified: true,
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
        is_verified: true,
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
        is_verified: true,
      },
    },
  ];

  try {
    // 1. Obtener todos los usuarios de Auth
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) throw listError;

    // 2. Eliminar todos los usuarios (Auth y Cascade a Profiles si está configurado, sino manual)
    for (const user of users) {
      await supabase.auth.admin.deleteUser(user.id);
    }

    // Limpiar tabla profiles por si acaso (si no hay cascade delete)
    await supabase.from("profiles").delete().neq("email", "dummy@example.com");

    const results = [];

    // 3. Crear los nuevos usuarios
    for (const user of testUsers) {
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

    return NextResponse.json({ message: "Base de datos reseteada con éxito", results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
