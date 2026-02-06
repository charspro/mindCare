// Hooks y utilidades para el módulo del psicólogo

export const RISK_LEVELS = {
  CRITICAL: "CRÍTICO",
  HIGH: "ALTO",
  MEDIUM: "MEDIO",
  LOW: "BAJO",
};

export const getRiskColor = (riskLevel: string) => {
  switch (riskLevel) {
    case RISK_LEVELS.CRITICAL:
      return "bg-red-100 text-red-700 border-red-300";
    case RISK_LEVELS.HIGH:
      return "bg-orange-100 text-orange-700 border-orange-300";
    case RISK_LEVELS.MEDIUM:
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
    case RISK_LEVELS.LOW:
      return "bg-green-100 text-green-700 border-green-300";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export const calculateRiskLevel = (
  estadoActual: number,
  estadoInicial: number,
  ansiedadLevel: string,
  tareasIncompletas: number
): string => {
  let points = 0;

  // Evaluar progreso
  if (estadoActual >= estadoInicial) {
    points += 3; // Sin progreso o empeoramiento
  } else if (estadoInicial - estadoActual < 3) {
    points += 2; // Poco progreso
  } else if (estadoInicial - estadoActual < 5) {
    points += 1; // Progreso moderado
  }

  // Evaluar nivel de ansiedad
  if (ansiedadLevel === "muy_alto") points += 2;
  else if (ansiedadLevel === "alto") points += 1;

  // Evaluar tareas incompletas
  if (tareasIncompletas > 5) points += 2;
  else if (tareasIncompletas > 2) points += 1;

  if (points >= 6) return RISK_LEVELS.CRITICAL;
  if (points >= 4) return RISK_LEVELS.HIGH;
  if (points >= 2) return RISK_LEVELS.MEDIUM;
  return RISK_LEVELS.LOW;
};

// Validaciones
export const validateDateRange = (
  startDate: string,
  endDate: string
): { valid: boolean; error?: string } => {
  if (!startDate || !endDate) {
    return { valid: false, error: "Las fechas son requeridas" };
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (end <= start) {
    return {
      valid: false,
      error: "La fecha final debe ser posterior a la fecha inicial",
    };
  }

  return { valid: true };
};

export const validateTimeSlot = (
  hour: string,
  minute: string
): { valid: boolean; error?: string } => {
  if (!hour || !minute) {
    return { valid: false, error: "Hora y minuto son requeridos" };
  }

  const h = parseInt(hour);
  const m = parseInt(minute);

  if (h < 0 || h > 23) {
    return { valid: false, error: "Hora inválida (0-23)" };
  }
  if (m < 0 || m > 59) {
    return { valid: false, error: "Minuto inválido (0-59)" };
  }

  return { valid: true };
};

export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validatePhone = (phone: string): boolean => {
  return /^\d{7,15}$/.test(phone.replace(/\D/g, ""));
};

// Formateo
export const formatDateRange = (startDate: string, endDate: string): string => {
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
  } catch {
    return "Rango de fechas inválido";
  }
};

export const formatTimeSlot = (hour: string, minute: string): string => {
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
};

// Calendario
export const getCalendarDaysInMonth = (
  year: number,
  month: number
): (number | null)[] => {
  const date = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const firstDay = date.getDay();
  const daysInMonth = lastDay.getDate();

  const days: (number | null)[] = [];

  // Días vacíos al inicio
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Días del mes
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  return days;
};

export const isDateInRange = (
  date: Date,
  startDate: Date,
  endDate: Date
): boolean => {
  return date >= startDate && date <= endDate;
};

export const getDayName = (dayIndex: number): string => {
  const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"];
  return days[dayIndex];
};

export const getMonthName = (monthIndex: number): string => {
  const months = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  return months[monthIndex];
};
