import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      email, 
      password, 
      nombres, 
      apellidos, 
      role, 
      fecha_nacimiento, 
      cedula, 
      carrera, 
      especialidad 
    } = body;

    // Create user using Admin SDK to bypass rate limits
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email to bypass rate limit of sending emails
      user_metadata: { nombres, apellidos, role }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    if (authData.user) {
      const codigo =
        role === 'estudiante'
          ? `EST-${Date.now().toString().slice(-6)}`
          : `PSI-${Date.now().toString().slice(-6)}`;

      // Asignar psicólogo aleatorio si es estudiante
      let psicologoId = null;
      if (role === 'estudiante') {
        const { data: psicologos } = await supabaseAdmin
          .from('profiles')
          .select('id')
          .eq('role', 'psicologo');
        
        if (psicologos && psicologos.length > 0) {
          const randomIndex = Math.floor(Math.random() * psicologos.length);
          psicologoId = psicologos[randomIndex].id;
        }
      }

      const profileData: Record<string, any> = {
        id: authData.user.id,
        role: role,
        nombres: nombres,
        apellidos: apellidos,
        email: email,
        codigo_generado: codigo,
        psicologo_asignado_id: psicologoId,
        is_verified: true // Mark as verified since we auto-confirmed
      };

      if (role === 'estudiante') {
        profileData.fecha_nacimiento = fecha_nacimiento || null;
        profileData.cedula = cedula;
        profileData.carrera = carrera;
      } else {
        profileData.especialidad = especialidad;
      }

      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .insert(profileData);

      if (profileError) {
        // Cleanup user if profile creation fails
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
        return NextResponse.json({ error: 'Error al crear perfil: ' + profileError.message }, { status: 400 });
      }

      return NextResponse.json({ message: 'Usuario creado exitosamente' }, { status: 200 });
    }

    return NextResponse.json({ error: 'Error desconocido al crear usuario' }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
