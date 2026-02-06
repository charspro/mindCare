import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const psicologoId = searchParams.get("psicologo_id");

  if (!psicologoId) {
    return NextResponse.json(
      { error: "Missing psicologo_id" },
      { status: 400 }
    );
  }

  try {
    // Obtener estudiantes
    const { data: estudiantesData } = await supabase
      .from("profiles")
      .select("*")
      .eq("psicologo_asignado_id", psicologoId)
      .eq("role", "estudiante");

    // Obtener tareas asignadas
    const { data: tareasData } = await supabase
      .from("actividades_asignadas")
      .select("*")
      .eq("psicologo_id", psicologoId);

    // Obtener pruebas asignadas
    const { data: pruebasData } = await supabase
      .from("pruebas_asignadas")
      .select("*")
      .eq("psicologo_id", psicologoId);

    // Obtener citas
    const { data: citasData } = await supabase
      .from("citas")
      .select("*")
      .eq("psicologo_id", psicologoId);

    // CALCULAR MÉTRICAS
    const totalEstudiantes = estudiantesData?.length || 0;
    
    const tareasCompletadas = tareasData?.filter(t => t.estado === "completada").length || 0;
    const tareasPendientes = tareasData?.filter(t => t.estado === "pendiente").length || 0;
    const tareasVencidas = tareasData?.filter(t => t.estado === "vencida").length || 0;
    
    const pruebasCompletadas = pruebasData?.filter(p => p.completada).length || 0;
    const pruebasPendientes = pruebasData?.filter(p => !p.completada).length || 0;
    
    const citasAceptadas = citasData?.filter(c => c.estado === "aceptada").length || 0;
    const citasPendientes = citasData?.filter(c => c.estado === "pendiente").length || 0;
    
    // Identificar estudiantes en riesgo (bajo progreso)
    const estudiantesEnRiesgo = estudiantesData?.filter(e => {
      const estadoActual = e.estado_actual || 0;
      const estadoInicial = e.estado_inicial || 0;
      // En riesgo si no hay progreso o empeoramiento
      return estadoActual >= estadoInicial || estadoActual < 0;
    }) || [];

    // Calcular promedio de ansiedad
    const promedioAnsiedad = estudiantesData
      ? estudiantesData.reduce((sum: number, e: any) => sum + (parseInt(e.nivel_ansiedad_inicial || "0")), 0) / totalEstudiantes
      : 0;

    return NextResponse.json({
      totalEstudiantes,
      tareasCompletadas,
      tareasPendientes,
      tareasVencidas,
      pruebasCompletadas,
      pruebasPendientes,
      citasAceptadas,
      citasPendientes,
      estudiantesEnRiesgo: estudiantesEnRiesgo.map(e => ({
        id: e.id,
        nombres: e.nombres,
        apellidos: e.apellidos,
        codigo: e.codigo_generado,
        ansiedad: e.nivel_ansiedad_inicial,
        progreso: e.estado_actual - e.estado_inicial,
      })),
      promedioAnsiedad,
      chartData: {
        tareas: {
          completadas: tareasCompletadas,
          pendientes: tareasPendientes,
          vencidas: tareasVencidas,
        },
        pruebas: {
          completadas: pruebasCompletadas,
          pendientes: pruebasPendientes,
        },
        citas: {
          aceptadas: citasAceptadas,
          pendientes: citasPendientes,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard metrics:", error);
    return NextResponse.json(
      { error: "Error al obtener métricas" },
      { status: 500 }
    );
  }
}
