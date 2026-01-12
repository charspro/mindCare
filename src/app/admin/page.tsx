"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  Brain,
  LogOut,
  Users,
  UserCog,
  ClipboardList,
  Plus,
  Trash2,
  Edit,
  X,
  Shield,
  AlertTriangle,
  Calendar,
} from "lucide-react";

interface Profile {
  id: string;
  nombres: string;
  apellidos: string;
  email: string;
  role: string;
  codigo_generado: string;
  carrera?: string;
  especialidad?: string;
  nivel_ansiedad_inicial?: string;
  test_inicial_completado?: boolean;
  psicologo_asignado_id?: string;
}

interface Actividad {
  id: string;
  titulo: string;
  descripcion: string;
  tipo: string;
  duracion_minutos: number;
  instrucciones: string;
}

interface ActividadAsignada {
    id: string;
    fecha_entrega: string;
    hora_entrega: string;
    estado: string;
    nota: number | null;
    nota_incumplimiento: string | null;
    estudiante: {
      nombres: string;
      apellidos: string;
    };
    actividad: {
      titulo: string;
    };
    psicologo: {
      nombres: string;
      apellidos: string;
    };
  }

interface Estudio {
  id: string;
  psicologo_id: string;
  titulo: string;
  institucion: string;
  fecha_obtencion: string;
  archivo_url: string | null;
}


const nivelAnsiedadColors: Record<string, string> = {
  bajo: "bg-green-100 text-green-700",
  moderado: "bg-yellow-100 text-yellow-700",
  alto: "bg-orange-100 text-orange-700",
  muy_alto: "bg-red-100 text-red-700",
};

  interface PruebaAsignada {
    id: string;
    titulo: string;
    tipo_prueba: string;
    fecha_fin: string;
    completada: boolean;
    resultado: any;
    estudiante: {
      nombres: string;
      apellidos: string;
    };
    psicologo: {
      nombres: string;
      apellidos: string;
    };
  }

  export default function AdminDashboard() {
    const router = useRouter();
    const supabase = createClient();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [usuarios, setUsuarios] = useState<Profile[]>([]);
    const [actividades, setActividades] = useState<Actividad[]>([]);
    const [actividadesAsignadas, setActividadesAsignadas] = useState<ActividadAsignada[]>([]);
    const [pruebasAsignadas, setPruebasAsignadas] = useState<PruebaAsignada[]>([]);
    const [estudios, setEstudios] = useState<Estudio[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"usuarios" | "actividades" | "incumplimientos" | "pruebas">("usuarios");

  const [filterRole, setFilterRole] = useState<string>("todos");
  const [showActividadModal, setShowActividadModal] = useState(false);
  const [showEstudiosAdminModal, setShowEstudiosAdminModal] = useState(false);
  const [selectedPsicologo, setSelectedPsicologo] = useState<Profile | null>(null);
  const [editingActividad, setEditingActividad] = useState<Actividad | null>(null);

  const [actividadForm, setActividadForm] = useState({
    titulo: "",
    descripcion: "",
    tipo: "",
    duracion_minutos: "",
    instrucciones: "",
    tipo_recurso: "texto",
    url_recurso: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth");
        return;
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        if (profileData.role !== "admin") {
          router.push("/auth");
          return;
        }
        setProfile(profileData);
      }

      const { data: usuariosData } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (usuariosData) {
        setUsuarios(usuariosData);
      }

      const { data: actividadesData } = await supabase
        .from("actividades")
        .select("*")
        .order("titulo");

      if (actividadesData) {
        setActividades(actividadesData);
      }

      const { data: asignadasData } = await supabase
        .from("actividades_asignadas")
        .select("*, estudiante:estudiante_id(nombres, apellidos), actividad:actividad_id(titulo), psicologo:psicologo_id(nombres, apellidos)")
        .order("fecha_entrega", { ascending: false });

        if (asignadasData) {
          const now = new Date();
          const processedData = asignadasData.map((act: ActividadAsignada) => {
            const deadline = new Date(`${act.fecha_entrega}T${act.hora_entrega || "23:59:00"}`);
            if (act.estado === "pendiente" && now > deadline) {
              return { ...act, estado: "vencida" };
            }
            return act;
          });
          setActividadesAsignadas(processedData);
        }

        const { data: pruebasData } = await supabase
          .from("pruebas_asignadas")
          .select("*, estudiante:estudiante_id(nombres, apellidos), psicologo:psicologo_id(nombres, apellidos)")
          .order("created_at", { ascending: false });

        if (pruebasData) {
          setPruebasAsignadas(pruebasData);
        }


      setLoading(false);
    };

    fetchData();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  const handleSaveActividad = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    let finalUrl = actividadForm.url_recurso;

    if (selectedFile) {
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `recursos/${Date.now()}_${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("actividades")
        .upload(filePath, selectedFile);

      if (uploadError) {
        toast.error("Error al subir archivo");
        setUploading(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("actividades")
        .getPublicUrl(filePath);
      
      finalUrl = publicUrl;
    }

    if (editingActividad) {
      const { error } = await supabase
        .from("actividades")
        .update({
          titulo: actividadForm.titulo,
          descripcion: actividadForm.descripcion,
          tipo: actividadForm.tipo,
          duracion_minutos: parseInt(actividadForm.duracion_minutos) || null,
          instrucciones: actividadForm.instrucciones,
          tipo_recurso: actividadForm.tipo_recurso,
          url_recurso: finalUrl,
        })
        .eq("id", editingActividad.id);

      if (error) {
        toast.error("Error al actualizar actividad");
        setUploading(false);
        return;
      }
      toast.success("Actividad actualizada");
    } else {
      const { error } = await supabase.from("actividades").insert({
        titulo: actividadForm.titulo,
        descripcion: actividadForm.descripcion,
        tipo: actividadForm.tipo,
        duracion_minutos: parseInt(actividadForm.duracion_minutos) || null,
        instrucciones: actividadForm.instrucciones,
        tipo_recurso: actividadForm.tipo_recurso,
        url_recurso: finalUrl,
      });

      if (error) {
        toast.error("Error al crear actividad");
        setUploading(false);
        return;
      }
      toast.success("Actividad creada");
    }

    setShowActividadModal(false);
    setEditingActividad(null);
    setSelectedFile(null);
    setActividadForm({
      titulo: "",
      descripcion: "",
      tipo: "",
      duracion_minutos: "",
      instrucciones: "",
      tipo_recurso: "texto",
      url_recurso: "",
    });
    setUploading(false);

    const { data: actividadesData } = await supabase
      .from("actividades")
      .select("*")
      .order("titulo");

    if (actividadesData) {
      setActividades(actividadesData);
    }
  };

  const handleDeleteActividad = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta actividad?")) return;

    const { error } = await supabase.from("actividades").delete().eq("id", id);

    if (error) {
      toast.error("Error al eliminar actividad");
      return;
    }

    toast.success("Actividad eliminada");
    setActividades(actividades.filter((a) => a.id !== id));
  };

  const handleDeleteUsuario = async (id: string, email: string) => {
    if (email === "admin@ansiedad.com") {
      toast.error("No puedes eliminar al administrador principal");
      return;
    }

    if (!confirm("¿Estás seguro de eliminar este usuario?")) return;

    const { error } = await supabase.from("profiles").delete().eq("id", id);

    if (error) {
      toast.error("Error al eliminar usuario");
      return;
    }

    toast.success("Usuario eliminado");
    setUsuarios(usuarios.filter((u) => u.id !== id));
  };

    const filteredUsuarios = filterRole === "todos" 
      ? usuarios 
      : usuarios.filter((u) => u.role === filterRole);

  const fetchEstudiosPsicologo = async (psicologoId: string) => {
    const { data, error } = await supabase
      .from("estudios_psicologo")
      .select("*")
      .eq("psicologo_id", psicologoId)
      .order("created_at", { ascending: false });
    
    if (!error && data) {
      setEstudios(data);
    }
  };

  const handleDeleteEstudioAdmin = async (id: string) => {
    if (!confirm("¿Eliminar este estudio?")) return;
    const { error } = await supabase.from("estudios_psicologo").delete().eq("id", id);
    if (!error) {
      toast.success("Estudio eliminado");
      if (selectedPsicologo) fetchEstudiosPsicologo(selectedPsicologo.id);
    }
  };

    const stats = {

    total: usuarios.length,
    estudiantes: usuarios.filter((u) => u.role === "estudiante").length,
    psicologos: usuarios.filter((u) => u.role === "psicologo").length,
    admins: usuarios.filter((u) => u.role === "admin").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Cargando panel de administración...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gradient-to-r from-[#1a1a2e] to-[#16213e] p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#3BB4C1] rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">MindCare</span>
            <span className="ml-2 px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm flex items-center gap-1">
              <Shield className="w-4 h-4" />
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-white hidden sm:block">
              <p className="font-semibold">{profile?.nombres} {profile?.apellidos}</p>
              <p className="text-sm text-white/70">Administrador</p>
            </div>
            <button onClick={handleLogout} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
              <LogOut className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#3BB4C1]/10 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-[#3BB4C1]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                <p className="text-gray-500 text-sm">Total usuarios</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.estudiantes}</p>
                <p className="text-gray-500 text-sm">Estudiantes</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#9B8AC4]/20 rounded-xl flex items-center justify-center">
                <UserCog className="w-6 h-6 text-[#9B8AC4]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.psicologos}</p>
                <p className="text-gray-500 text-sm">Psicólogos</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{actividades.length}</p>
                <p className="text-gray-500 text-sm">Actividades</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl card-shadow overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("usuarios")}
              className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                activeTab === "usuarios" ? "text-[#3BB4C1] border-b-2 border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Users className="w-5 h-5 inline mr-2" />
              Gestión de Usuarios
            </button>
<button
                onClick={() => setActiveTab("actividades")}
                className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                  activeTab === "actividades" ? "text-[#3BB4C1] border-b-2 border-[#3BB4C1] bg-[#3BB4C1]/5" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <ClipboardList className="w-5 h-5 inline mr-2" />
                Gestión de Actividades
              </button>
                <button
                  onClick={() => setActiveTab("incumplimientos")}
                  className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                    activeTab === "incumplimientos" ? "text-red-500 border-b-2 border-red-500 bg-red-50" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5 inline mr-2" />
                  Incumplimientos ({actividadesAsignadas.filter(a => a.estado === "vencida" || a.nota_incumplimiento).length})
                </button>
                <button
                  onClick={() => setActiveTab("pruebas")}
                  className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                    activeTab === "pruebas" ? "text-blue-500 border-b-2 border-blue-500 bg-blue-50" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Calendar className="w-5 h-5 inline mr-2" />
                  Pruebas Asig.
                </button>
              </div>


          <div className="p-6">
            {activeTab === "usuarios" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600 font-medium">Filtrar por:</span>
                    <select
                      className="input-style max-w-[180px]"
                      value={filterRole}
                      onChange={(e) => setFilterRole(e.target.value)}
                    >
                      <option value="todos">Todos</option>
                      <option value="estudiante">Estudiantes</option>
                      <option value="psicologo">Psicólogos</option>
                      <option value="admin">Administradores</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Usuario</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Rol</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Código</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Info</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsuarios.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-semibold text-gray-800">{user.nombres} {user.apellidos}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              user.role === "admin" ? "bg-red-100 text-red-700" :
                              user.role === "psicologo" ? "bg-purple-100 text-purple-700" :
                              "bg-blue-100 text-blue-700"
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{user.codigo_generado}</td>
                          <td className="py-3 px-4">
                            {user.role === "estudiante" && (
                              <div className="text-sm">
                                <p className="text-gray-600">{user.carrera}</p>
                                {user.nivel_ansiedad_inicial && (
                                  <span className={`px-2 py-0.5 rounded text-xs ${nivelAnsiedadColors[user.nivel_ansiedad_inicial]}`}>
                                    Ansiedad: {user.nivel_ansiedad_inicial}
                                  </span>
                                )}
                              </div>
                            )}
                            {user.role === "psicologo" && (
                              <p className="text-sm text-gray-600">{user.especialidad}</p>
                            )}
                          </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                {user.role === "psicologo" && (
                                  <button
                                    onClick={() => {
                                      setSelectedPsicologo(user);
                                      fetchEstudiosPsicologo(user.id);
                                      setShowEstudiosAdminModal(true);
                                    }}
                                    className="p-2 text-[#3BB4C1] hover:bg-[#3BB4C1]/10 rounded-lg transition-colors"
                                    title="Ver Estudios"
                                  >
                                    <Shield className="w-5 h-5" />
                                  </button>
                                )}
                                {user.email !== "admin@ansiedad.com" && (
                                  <button
                                    onClick={() => handleDeleteUsuario(user.id, user.email)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Eliminar Usuario"
                                  >
                                    <Trash2 className="w-5 h-5" />
                                  </button>
                                )}
                              </div>
                            </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "actividades" && (
              <div>
                <div className="flex justify-end mb-6">
                    <button
                      onClick={() => {
                        setEditingActividad(null);
                        setSelectedFile(null);
                        setActividadForm({
                          titulo: "",
                          descripcion: "",
                          tipo: "",
                          duracion_minutos: "",
                          instrucciones: "",
                          tipo_recurso: "texto",
                          url_recurso: "",
                        });
                        setShowActividadModal(true);
                      }}
                      className="btn-primary flex items-center gap-2"
                    >

                    <Plus className="w-5 h-5" />
                    Nueva Actividad
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {actividades.map((act) => (
                    <div key={act.id} className="p-4 rounded-xl border border-gray-100 hover:border-[#3BB4C1]/30 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800">{act.titulo}</h3>
                          <p className="text-sm text-gray-500 mt-1">{act.descripcion}</p>
                          <div className="flex items-center gap-3 mt-3">
                            <span className="px-2 py-1 bg-[#3BB4C1]/10 text-[#3BB4C1] rounded text-xs font-medium">{act.tipo}</span>
                            {act.duracion_minutos && (
                              <span className="text-xs text-gray-500">{act.duracion_minutos} min</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingActividad(act);
                                setSelectedFile(null);
                                setActividadForm({
                                  titulo: act.titulo,
                                  descripcion: act.descripcion,
                                  tipo: act.tipo,
                                  duracion_minutos: act.duracion_minutos?.toString() || "",
                                  instrucciones: act.instrucciones || "",
                                  tipo_recurso: (act as any).tipo_recurso || "texto",
                                  url_recurso: (act as any).url_recurso || "",
                                });
                                setShowActividadModal(true);
                              }}
                              className="p-2 text-[#3BB4C1] hover:bg-[#3BB4C1]/10 rounded-lg transition-colors"
                            >

                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteActividad(act.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
</div>
                </div>
              )}

                {activeTab === "incumplimientos" && (
                  <div className="max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    Actividades Vencidas e Incumplimientos
                  </h3>
                  {actividadesAsignadas.filter(a => a.estado === "vencida" || a.nota_incumplimiento).length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <AlertTriangle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p>No hay incumplimientos registrados</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {actividadesAsignadas
                        .filter(a => a.estado === "vencida" || a.nota_incumplimiento)
                        .map((act) => (
                          <div key={act.id} className="p-4 rounded-xl border-2 border-red-100 bg-red-50/30">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-800">{act.actividad?.titulo}</h4>
                                <p className="text-sm text-gray-600">
                                  Estudiante: <strong>{act.estudiante?.nombres} {act.estudiante?.apellidos}</strong>
                                </p>
                                <p className="text-sm text-gray-500">
                                  Psicólogo: {act.psicologo?.nombres} {act.psicologo?.apellidos}
                                </p>
                                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>Fecha límite: {new Date(act.fecha_entrega).toLocaleDateString("es-ES")} - {act.hora_entrega?.slice(0, 5) || "23:59"}</span>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                  act.estado === "vencida" ? "bg-red-100 text-red-700" :
                                  act.estado === "evaluada" ? "bg-green-100 text-green-700" :
                                  "bg-gray-100 text-gray-700"
                                }`}>
                                  {act.estado === "vencida" ? "NO REALIZADA" : act.estado}
                                </span>
                                {act.nota !== null && (
                                  <span className="font-bold text-gray-700">Nota: {act.nota}/10</span>
                                )}
                              </div>
                            </div>
                            {act.nota_incumplimiento && (
                              <div className="mt-3 p-3 bg-red-100 rounded-lg border border-red-200">
                                <p className="text-xs font-bold text-red-700 uppercase mb-1">Nota de Incumplimiento</p>
                                <p className="text-sm text-red-800">{act.nota_incumplimiento}</p>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
                )}

                {activeTab === "pruebas" && (
                  <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    Pruebas Evaluativas Asignadas
                  </h3>
                  {pruebasAsignadas.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Calendar className="w-16 h-16 mx-auto mb-4 opacity-30" />
                      <p>No hay pruebas asignadas</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pruebasAsignadas.map((p) => (
                        <div key={p.id} className="p-4 rounded-xl border border-gray-100 flex items-center justify-between bg-white shadow-sm">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-gray-800">{p.titulo}</h3>
                              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold uppercase">{p.tipo_prueba}</span>
                            </div>
                            <p className="text-sm text-gray-600">
                              Estudiante: <strong>{p.estudiante?.nombres} {p.estudiante?.apellidos}</strong>
                            </p>
                            <p className="text-xs text-gray-500">
                              Psicólogo: {p.psicologo?.nombres} {p.psicologo?.apellidos}
                            </p>
                            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Límite: {new Date(p.fecha_fin).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            {p.completada && p.resultado && (
                              <div className="text-right border-r pr-4 border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase">Puntaje</p>
                                <p className="font-black text-[#3BB4C1] leading-none">{p.resultado.puntaje}</p>
                                <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">{p.resultado.nivel}</p>
                              </div>
                            )}
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                              p.completada ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                            }`}>
                              {p.completada ? "Completada" : "Pendiente"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>


      {showActividadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {editingActividad ? "Editar Actividad" : "Nueva Actividad"}
              </h2>
              <button onClick={() => setShowActividadModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSaveActividad} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Título</label>
                <input
                  type="text"
                  className="input-style"
                  value={actividadForm.titulo}
                  onChange={(e) => setActividadForm({ ...actividadForm, titulo: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Descripción</label>
                <textarea
                  className="input-style min-h-[80px]"
                  value={actividadForm.descripcion}
                  onChange={(e) => setActividadForm({ ...actividadForm, descripcion: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Tipo</label>
                  <select
                    className="input-style"
                    value={actividadForm.tipo}
                    onChange={(e) => setActividadForm({ ...actividadForm, tipo: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="relajacion">Relajación</option>
                    <option value="meditacion">Meditación</option>
                    <option value="escritura">Escritura</option>
                    <option value="ejercicio">Ejercicio</option>
                    <option value="mindfulness">Mindfulness</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Duración (min)</label>
                  <input
                    type="number"
                    className="input-style"
                    value={actividadForm.duracion_minutos}
                    onChange={(e) => setActividadForm({ ...actividadForm, duracion_minutos: e.target.value })}
                  />
                </div>
              </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">Tipo de Recurso</label>
                      <select
                        className="input-style"
                        value={actividadForm.tipo_recurso}
                        onChange={(e) => {
                          setActividadForm({ ...actividadForm, tipo_recurso: e.target.value });
                          setSelectedFile(null);
                        }}
                      >
                        <option value="texto">Solo Texto</option>
                        <option value="imagen">Imagen</option>
                        <option value="audio">Audio</option>
                        <option value="video">Video</option>
                      </select>
                    </div>
                    <div>
                      {actividadForm.tipo_recurso !== "texto" ? (
                        <>
                          <label className="block text-gray-700 font-medium mb-2">Cargar Archivo</label>
                          <input
                            type="file"
                            className="input-style pt-2"
                            accept={
                              actividadForm.tipo_recurso === "imagen" ? "image/*" :
                              actividadForm.tipo_recurso === "audio" ? "audio/*" :
                              actividadForm.tipo_recurso === "video" ? "video/*" : "*"
                            }
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                setSelectedFile(e.target.files[0]);
                              }
                            }}
                          />
                          {actividadForm.url_recurso && !selectedFile && (
                            <p className="text-[10px] text-[#3BB4C1] mt-1 truncate">Archivo actual: {actividadForm.url_recurso.split("/").pop()}</p>
                          )}
                        </>
                      ) : (
                        <>
                          <label className="block text-gray-700 font-medium mb-2 opacity-50">URL (No requerido)</label>
                          <input
                            type="text"
                            className="input-style opacity-50 cursor-not-allowed"
                            disabled
                            placeholder="Solo para recursos externos"
                          />
                        </>
                      )}
                    </div>
                  </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">Instrucciones</label>

                <textarea
                  className="input-style min-h-[100px]"
                  value={actividadForm.instrucciones}
                  onChange={(e) => setActividadForm({ ...actividadForm, instrucciones: e.target.value })}
                />
              </div>
              <button type="submit" className="w-full btn-primary">
                {editingActividad ? "Guardar Cambios" : "Crear Actividad"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showEstudiosAdminModal && selectedPsicologo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Estudios de {selectedPsicologo.nombres}</h2>
                <p className="text-sm text-gray-500">Gestión administrativa de títulos y certificados</p>
              </div>
              <button onClick={() => setShowEstudiosAdminModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
              {estudios.map((est) => (
                <div key={est.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center group">
                  <div>
                    <h4 className="font-bold text-gray-800">{est.titulo}</h4>
                    <p className="text-sm text-gray-500">{est.institucion}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-gray-400 font-bold uppercase">{est.fecha_obtencion}</span>
                      {est.archivo_url && (
                        <a href={est.archivo_url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#3BB4C1] font-black uppercase hover:underline">Ver Documento</a>
                      )}
                    </div>
                  </div>
                  <button onClick={() => handleDeleteEstudioAdmin(est.id)} className="p-2 text-red-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              {estudios.length === 0 && (
                <div className="text-center py-10 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <p className="text-gray-400">Este psicólogo no tiene estudios registrados.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
