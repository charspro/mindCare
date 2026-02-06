import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const asignacionId = searchParams.get("asignacion_id");

  if (!asignacionId) {
    return NextResponse.json(
      { error: "Missing asignacion_id parameter" },
      { status: 400 }
    );
  }

  try {
    // Get the assigned activity details
    const { data: asignacion, error: asignacionError } = await supabase
      .from("actividades_asignadas")
      .select(
        `
        id,
        estado,
        fecha_inicio,
        fecha_entrega,
        hora_entrega,
        fecha_completada,
        puntaje,
        archivos_subidos,
        estudiante_id,
        actividad_id,
        estudiante:estudiante_id(id, nombres, apellidos, codigo_generado),
        actividad:actividad_id(id, titulo, descripcion, tipo)
      `
      )
      .eq("id", asignacionId)
      .single();

    if (asignacionError || !asignacion) {
      return NextResponse.json(
        { error: "Asignación no encontrada" },
        { status: 404 }
      );
    }

    // Calculate time spent
    let tiempoGastado = null;
    if (asignacion.fecha_inicio && asignacion.fecha_completada) {
      const inicio = new Date(asignacion.fecha_inicio);
      const completada = new Date(asignacion.fecha_completada);
      tiempoGastado = Math.round((completada.getTime() - inicio.getTime()) / 1000 / 60); // in minutes
    }

    // Get uploaded files if any
    let archivos = [];
    if (asignacion.archivos_subidos && asignacion.archivos_subidos.length > 0) {
      // Get file details from storage
      for (const fileName of asignacion.archivos_subidos) {
        const { data: fileData } = await supabase.storage
          .from("actividades")
          .list("", {
            limit: 1,
            search: fileName,
          });

        if (fileData && fileData.length > 0) {
          const file = fileData[0];
          const { data: { publicUrl } } = supabase.storage
            .from("actividades")
            .getPublicUrl(fileName);

          archivos.push({
            nombre: file.name,
            tamaño: file.metadata?.size || 0,
            url: publicUrl,
            subido: file.updated_at,
          });
        }
      }
    }

    // Structure response
    const detalles = {
      id: asignacion.id,
      titulo: asignacion.actividad[0]?.titulo || "",
      descripcion: asignacion.actividad[0]?.descripcion || "",
      tipo: asignacion.actividad[0]?.tipo || "",
      estado: asignacion.estado,
      puntaje: asignacion.puntaje,
      tiempoGastado,
      fechaInicio: asignacion.fecha_inicio,
      fechaCompletada: asignacion.fecha_completada,
      fechaEntrega: asignacion.fecha_entrega,
      horaEntrega: asignacion.hora_entrega,
      archivos,
      estudiante: asignacion.estudiante,
    };

    return NextResponse.json(detalles);
  } catch (error) {
    console.error("Error fetching activity details:", error);
    return NextResponse.json(
      { error: "Error al obtener detalles de la actividad" },
      { status: 500 }
    );
  }
}
