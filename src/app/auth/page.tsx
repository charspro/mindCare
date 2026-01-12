"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Eye, EyeOff, Heart, Shield, Users, Brain, CheckCircle2, XCircle } from "lucide-react";
import { Suspense } from "react";

const carreras = [
  "Ingeniería en Software",
  "Ingeniería en Sistemas",
  "Ingeniería Industrial",
  "Medicina",
  "Psicología",
  "Derecho",
  "Administración de Empresas",
  "Contabilidad",
  "Comunicación Social",
  "Arquitectura",
];

const especialidades = [
  "Psicología Clínica",
  "Psicología Educativa",
  "Neuropsicología",
  "Psicología Organizacional",
  "Terapia Cognitivo-Conductual",
  "Psicoterapia",
];

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<"login" | "register">(
    tabParam === "register" ? "register" : "login"
  );
  const [role, setRole] = useState<"estudiante" | "psicologo">("estudiante");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    nombres: "",
    apellidos: "",
    email: "",
    password: "",
    confirmPassword: "",
    fecha_nacimiento: "",
    cedula: "",
    carrera: "",
    especialidad: "",
  });

  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false,
    match: false,
  });

  useEffect(() => {
    const { password, confirmPassword } = registerForm;
    setPasswordValidation({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      match: password.length > 0 && password === confirmPassword,
    });
  }, [registerForm.password, registerForm.confirmPassword]);

  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginForm.email,
      password: loginForm.password,
    });

    if (error) {
      if (error.message.includes("Email not confirmed")) {
        toast.error("Correo no verificado. Por favor revisa tu bandeja de entrada.");
        setNeedsVerification(true);
      } else if (error.message.includes("Invalid login credentials")) {
        toast.error("Usuario no existente o contraseña incorrecta.");
      } else {
        toast.error("Error: " + error.message);
      }
      setLoading(false);
      return;
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, test_inicial_completado, psicologo_asignado_id, is_verified")
        .eq("id", data.user.id)
        .single();

      if (profile) {
        // Actualizar estado de verificación si es necesario
        if (!profile.is_verified) {
          await supabase.from("profiles").update({ is_verified: true }).eq("id", data.user.id);
        }

        if (profile.role === "admin") {
          router.push("/admin");
        } else if (profile.role === "psicologo") {
          router.push("/psicologo");
        } else if (profile.role === "estudiante") {
          if (!profile.psicologo_asignado_id) {
            router.push("/estudiante/seleccionar-psicologo");
          } else if (!profile.test_inicial_completado) {
            router.push("/estudiante/test-inicial");
          } else {
            router.push("/estudiante");
          }
        }
        toast.success("¡Bienvenido de nuevo!");
      }
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar todas las reglas
    const allValid = Object.values(passwordValidation).every(v => v);
    if (!allValid) {
      toast.error("Por favor cumple con todos los requisitos de seguridad de la contraseña.");
      return;
    }

    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: registerForm.email,
      password: registerForm.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      }
    });

    if (authError) {
      if (authError.message.includes("rate limit exceeded")) {
        toast.error("Has intentado registrarte demasiadas veces. Por favor, espera unos minutos o intenta con otro correo.");
      } else {
        toast.error("Error al crear cuenta: " + authError.message);
      }
      setLoading(false);
      return;
    }

    if (authData.user) {
      const codigo =
        role === "estudiante"
          ? `EST-${Date.now().toString().slice(-6)}`
          : `PSI-${Date.now().toString().slice(-6)}`;

      // Asignar psicólogo aleatorio si es estudiante
      let psicologoId = null;
      if (role === "estudiante") {
        const { data: psicologos } = await supabase
          .from("profiles")
          .select("id")
          .eq("role", "psicologo");
        
        if (psicologos && psicologos.length > 0) {
          const randomIndex = Math.floor(Math.random() * psicologos.length);
          psicologoId = psicologos[randomIndex].id;
        }
      }

      const profileData: Record<string, unknown> = {
        id: authData.user.id,
        role: role,
        nombres: registerForm.nombres,
        apellidos: registerForm.apellidos,
        email: registerForm.email,
        codigo_generado: codigo,
        psicologo_asignado_id: psicologoId,
        is_verified: false
      };

      if (role === "estudiante") {
        profileData.fecha_nacimiento = registerForm.fecha_nacimiento || null;
        profileData.cedula = registerForm.cedula;
        profileData.carrera = registerForm.carrera;
      } else {
        profileData.especialidad = registerForm.especialidad;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .insert(profileData);

      if (profileError) {
        toast.error("Error al crear perfil: " + profileError.message);
        setLoading(false);
        return;
      }

      setNeedsVerification(true);
      toast.success("¡Cuenta creada! Revisa tu correo para verificarla.");
    }

    setLoading(false);
  };

  const handleResendVerification = async () => {
    const email = activeTab === "login" ? loginForm.email : registerForm.email;
    if (!email) {
      toast.error("Por favor ingresa tu correo electrónico.");
      return;
    }
    
    setLoading(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email,
    });

    if (error) {
      toast.error("Error al reenviar: " + error.message);
    } else {
      toast.success("Correo de verificación reenviado.");
    }
    setLoading(false);
  };

  if (needsVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-bg p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
            <Shield className="w-10 h-10 text-blue-500" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">Verifica tu correo</h2>
          <p className="text-gray-600">
            Hemos enviado un enlace de verificación a su correo institucional. 
            Por favor, confírmelo para poder acceder a su cuenta.
          </p>
          <div className="pt-4 space-y-3">
            <button
              onClick={handleResendVerification}
              disabled={loading}
              className="w-full btn-primary"
            >
              {loading ? "Reenviando..." : "Reenviar correo de verificación"}
            </button>
            <button
              onClick={() => setNeedsVerification(false)}
              className="w-full py-3 text-gray-500 font-medium hover:text-gray-700 transition-colors"
            >
              Volver al inicio de sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 gradient-bg flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-40 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Brain className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">MindCare</h1>
          </div>
          <p className="text-xl text-white/90 font-medium">
            Tu bienestar mental es prioridad
          </p>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="flex items-start gap-4 animate-float">
            <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center flex-shrink-0">
              <Heart className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-1">
                Apoyo Profesional
              </h3>
              <p className="text-white/80">
                Conecta con psicólogos especializados en ansiedad académica
              </p>
            </div>
          </div>

          <div
            className="flex items-start gap-4 animate-float"
            style={{ animationDelay: "0.5s" }}
          >
            <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center flex-shrink-0">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-1">
                Seguro y Confidencial
              </h3>
              <p className="text-white/80">
                Tu información está protegida y es completamente privada
              </p>
            </div>
          </div>

          <div
            className="flex items-start gap-4 animate-float"
            style={{ animationDelay: "1s" }}
          >
            <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center flex-shrink-0">
              <Users className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-1">
                Comunidad de Apoyo
              </h3>
              <p className="text-white/80">
                No estás solo. Mejora tu rendimiento académico cuidando tu mente
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-white/70 text-sm">
            ¿Necesitas ayuda urgente? Llama al{" "}
            <span className="font-bold text-white">911</span>
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="bg-gray-100 p-1 rounded-full flex mb-8">
            <button
              onClick={() => setActiveTab("login")}
              className={`flex-1 py-3 px-6 rounded-full font-semibold transition-all duration-300 ${
                activeTab === "login"
                  ? "bg-white text-gray-800 shadow-md"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => setActiveTab("register")}
              className={`flex-1 py-3 px-6 rounded-full font-semibold transition-all duration-300 ${
                activeTab === "register"
                  ? "bg-white text-gray-800 shadow-md"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Registrarse
            </button>
          </div>

          {activeTab === "login" ? (
            <div className="bg-white rounded-3xl p-8 card-shadow">
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
                Bienvenido de nuevo
              </h2>
              <p className="text-gray-500 text-center mb-8">
                Ingresa para continuar tu proceso
              </p>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Correo institucional
                  </label>
                  <input
                    type="email"
                    placeholder="estudiante@espe.edu.ec"
                    className="input-style"
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="input-style pr-12"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50"
                >
                  {loading ? "Ingresando..." : "Ingresar a mi Espacio"}
                </button>
              </form>

              <p className="text-center text-gray-500 mt-6 text-sm">
                ¿Necesitas ayuda urgente? Llama al{" "}
                <span className="font-bold text-gray-700">911</span>
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 card-shadow max-h-[80vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
                Crear Cuenta
              </h2>
              <p className="text-gray-500 text-center mb-6">
                Únete a la comunidad MindCare
              </p>

              <div className="bg-gray-100 p-1 rounded-full flex mb-6">
                <button
                  type="button"
                  onClick={() => setRole("estudiante")}
                  className={`flex-1 py-2.5 px-4 rounded-full font-semibold transition-all duration-300 text-sm ${
                    role === "estudiante"
                      ? "bg-[#3BB4C1] text-white shadow-md"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Soy Estudiante
                </button>
                <button
                  type="button"
                  onClick={() => setRole("psicologo")}
                  className={`flex-1 py-2.5 px-4 rounded-full font-semibold transition-all duration-300 text-sm ${
                    role === "psicologo"
                      ? "bg-[#3BB4C1] text-white shadow-md"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Soy Psicólogo
                </button>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2 text-sm">
                      Nombres
                    </label>
                    <input
                      type="text"
                      placeholder={role === "estudiante" ? "Juan" : "María"}
                      className="input-style"
                      value={registerForm.nombres}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          nombres: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2 text-sm">
                      Apellidos
                    </label>
                    <input
                      type="text"
                      placeholder={role === "estudiante" ? "Pérez" : "López"}
                      className="input-style"
                      value={registerForm.apellidos}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          apellidos: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                {role === "estudiante" ? (
                  <>
                    <div>
                      <label className="block text-gray-700 font-medium mb-2 text-sm">
                        Fecha de nacimiento
                      </label>
                      <input
                        type="date"
                        className="input-style"
                        value={registerForm.fecha_nacimiento}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            fecha_nacimiento: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Cédula
                        </label>
                        <input
                          type="text"
                          placeholder="1712345678"
                          className="input-style"
                          value={registerForm.cedula}
                          onChange={(e) =>
                            setRegisterForm({
                              ...registerForm,
                              cedula: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Carrera
                        </label>
                        <select
                          className="input-style"
                          value={registerForm.carrera}
                          onChange={(e) =>
                            setRegisterForm({
                              ...registerForm,
                              carrera: e.target.value,
                            })
                          }
                        >
                          <option value="">Selecciona tu carrera</option>
                          {carreras.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-gray-700 font-medium mb-2 text-sm">
                      Especialidad
                    </label>
                    <select
                      className="input-style"
                      value={registerForm.especialidad}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          especialidad: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Selecciona tu especialidad</option>
                      {especialidades.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-gray-700 font-medium mb-2 text-sm">
                    Correo institucional
                  </label>
                  <input
                    type="email"
                    placeholder={
                      role === "estudiante"
                        ? "estudiante@espe.edu.ec"
                        : "dr.lopez@espe.edu.ec"
                    }
                    className="input-style"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        email: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2 text-sm">
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="input-style pr-10"
                        value={registerForm.password}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            password: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2 text-sm">
                      Repetir Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="input-style pr-10"
                        value={registerForm.confirmPassword}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Password rules list */}
                <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Requisitos de seguridad:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <ValidationItem label="Mínimo 8 caracteres" isValid={passwordValidation.length} />
                    <ValidationItem label="Una mayúscula" isValid={passwordValidation.upper} />
                    <ValidationItem label="Una minúscula" isValid={passwordValidation.lower} />
                    <ValidationItem label="Un número" isValid={passwordValidation.number} />
                    <ValidationItem label="Un símbolo (!@#...)" isValid={passwordValidation.special} />
                    <ValidationItem label="Contraseñas coinciden" isValid={passwordValidation.match} />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50"
                >
                  {loading ? "Creando cuenta..." : "Crear mi Cuenta"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ValidationItem({ label, isValid }: { label: string; isValid: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {isValid ? (
        <CheckCircle2 className="w-4 h-4 text-green-500" />
      ) : (
        <XCircle className="w-4 h-4 text-gray-300" />
      )}
      <span className={`text-xs ${isValid ? "text-green-700 font-medium" : "text-gray-400"}`}>
        {label}
      </span>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center gradient-bg">
          <div className="text-white text-xl">Cargando...</div>
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
