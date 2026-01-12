import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && data.user) {
      // Marcar como verificado en el perfil
      await supabase
        .from("profiles")
        .update({ is_verified: true })
        .eq("id", data.user.id);
        
      return NextResponse.redirect(`${requestUrl.origin}/auth?verified=true`);
    }
  }

  // Si algo sale mal, volver al login
  return NextResponse.redirect(`${requestUrl.origin}/auth?error=verification_failed`);
}
