const STORAGE_KEY = "mi_agenda_v5";
const LEGACY_KEYS = ["mi_agenda_v4", "mi_agenda_v3", "mi_agenda_diaria_v2", "mis_tareas_semanales_v1"];
const CIRC = 2 * Math.PI * 25;
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];
const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const CATEGORIAS_TAREA = ["General", "Estudio", "Proyecto", "Trabajo", "Personal"];
const CATEGORIAS_ELAB = ["Proyecto", "Estudio", "Trabajo", "Personal", "Idea"];
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HEX = /^#[0-9a-fA-F]{6}$/;

const TEMAS = [
  { id: "grafito", nombre: "Grafito lavanda", top: "#4e4e52", bl: "#b5c1ff", br: "#7d7d80" },
  { id: "azul-clasico", nombre: "Azul clásico", top: "#1a4d8f", bl: "#99c2ff", br: "#6c809c" },
  { id: "azul-pizarra", nombre: "Azul pizarra", top: "#3c485e", bl: "#b8c7e0", br: "#7c828f" },
  { id: "petroleo", nombre: "Gris petróleo", top: "#3d4e54", bl: "#b4ced4", br: "#748388" },
  { id: "turquesa", nombre: "Turquesa", top: "#005f5b", bl: "#78e5da", br: "#558482" },
  { id: "verde-bosque", nombre: "Verde bosque", top: "#2a5a21", bl: "#a2de8e", br: "#6d8468" },
  { id: "salvia", nombre: "Salvia", top: "#475244", bl: "#bbcbb5", br: "#7b8278" },
  { id: "oliva", nombre: "Oliva dorado", top: "#5d5404", bl: "#e3d45f", br: "#8f8851" },
  { id: "ambar", nombre: "Ámbar cobrizo", top: "#783a07", bl: "#ffb17a", br: "#99715a" },
  { id: "cafe", nombre: "Café suave", top: "#5b463d", bl: "#dfc0b3", br: "#8b7870" },
  { id: "granate", nombre: "Granate rosa", top: "#792b40", bl: "#ffa3ba", br: "#966d79" },
  { id: "malva", nombre: "Malva gris", top: "#57414b", bl: "#dbb9c7", br: "#87727c" },
  { id: "ciruela", nombre: "Ciruela magenta", top: "#682d5e", bl: "#f9a8ec", br: "#8f6c8a" },
  { id: "violeta", nombre: "Violeta", top: "#4f357a", bl: "#d2b4ff", br: "#817396" }
];

const AVATARES = [
  { id: "cat", emoji: "🐈", bg: "#a7dce6", label: "Gato" },
  { id: "dog", emoji: "🐕", bg: "#ffe478", label: "Perro" },
  { id: "dragon", emoji: "🐉", bg: "#d9e7dc", label: "Dragón" },
  { id: "elephant", emoji: "🐘", bg: "#ffb5c8", label: "Elefante" },
  { id: "fox", emoji: "🦊", bg: "#ffd0c9", label: "Zorro" },
  { id: "monkey", emoji: "🐒", bg: "#ffe07d", label: "Mono" },
  { id: "panda", emoji: "🐼", bg: "#c59cf2", label: "Panda" },
  { id: "penguin", emoji: "🐧", bg: "#f4b9aa", label: "Pingüino" },
  { id: "butterfly", emoji: "🦋", bg: "#3b82f6", label: "Mariposa" },
  { id: "rabbit", emoji: "🐇", bg: "#38b2c4", label: "Conejo" },
  { id: "unicorn", emoji: "🦄", bg: "#d9d7f1", label: "Unicornio" },
  { id: "basketball", emoji: "🏀", bg: "#a5e8f3", label: "Básquet" },
  { id: "bicycle", emoji: "🚲", bg: "#2563eb", label: "Bicicleta" },
  { id: "bird", emoji: "🐦", bg: "#c9c4e6", label: "Pájaro" },
  { id: "cheese", emoji: "🧀", bg: "#b589f5", label: "Queso" },
  { id: "football", emoji: "🏈", bg: "#e8ed9f", label: "Balón ovalado" },
  { id: "soccer", emoji: "⚽", bg: "#8fe3b2", label: "Fútbol" },
  { id: "music", emoji: "🎧", bg: "#f9c6d6", label: "Música" }
];

const SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const SVG_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const SVG_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
const SVG_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.5" r="3"/><path d="M6.5 18.2a6.5 6.5 0 0 1 11 0"/></svg>';
const SVG_UPLOAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M12 12v6m0 0-2.5-2.5M12 18l2.5-2.5"/></svg>';
const SVG_DROPPER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>';
const SVG_CAL_BRAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/><path d="m9 15 2 2 4-4"/></svg>';

const ahoraInicial = new Date();
let hoyClave = claveFecha(ahoraInicial);
let fechaSeleccionada = hoyClave;
let vistaActiva = "hoy";
let vistaAnterior = "hoy";
let vistaAnio = ahoraInicial.getFullYear();
let vistaMes = ahoraInicial.getMonth();
let calModo = "mes";
let calFiltro = "todo";
let hoyFiltro = "todas";
let histFiltro = "todo";
let timerToast = null;
let timerNotaHoy = null;
let timerNotaInsp = null;
let timerBorrar = null;
let confirmarBorrar = false;

const el = (id) => document.getElementById(id);

const vistaEls = {
  hoy: el("vista-hoy"),
  calendario: el("vista-calendario"),
  historial: el("vista-historial"),
  ajustes: el("vista-ajustes")
};

el("kpi-arco").style.strokeDasharray = String(CIRC);

function perfilPorDefecto() {
  return {
    nombre: "",
    temaId: "verde-bosque",
    colorCustom: "#2a5a21",
    avatarId: "default",
    avatarCustom: null
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r, g, b) {
  const to = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function hexToHsl(hex) {
  const { r: rr, g: gg, b: bb } = hexToRgb(hex);
  const r = rr / 255;
  const g = gg / 255;
  const b = bb / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const k = (n) => (n + hh / 30) % 12;
  const a = ss * Math.min(ll, 1 - ll);
  const f = (n) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(255 * f(0), 255 * f(8), 255 * f(4));
}

function luminanciaRelativa(hex) {
  const { r, g, b } = hexToRgb(hex);
  const conv = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

function derivarTemaCustom(hex) {
  const limpio = REGEX_HEX.test(hex) ? hex : "#2a5a21";
  const { h, s } = hexToHsl(limpio);
  const top = hslToHex(h, Math.min(62, Math.max(12, s * 0.85)), 26);
  const bl = hslToHex(h, Math.min(82, Math.max(24, s * 0.9)), 76);
  const br = hslToHex(h, Math.min(28, Math.max(8, s * 0.35)), 48);
  return { id: "custom", nombre: "Personalizado", top, bl, br };
}

function obtenerTemaActivo(perfil) {
  if (perfil.temaId === "custom") return derivarTemaCustom(perfil.colorCustom);
  return TEMAS.find((t) => t.id === perfil.temaId) || TEMAS[5];
}

function formatearTituloAgenda(nombre) {
  const limpio = (nombre || "").trim();
  if (!limpio) return "Mi Agenda";
  if (/^el\s+/i.test(limpio)) return `Agenda del ${limpio.slice(3).trim()}`;
  return `Agenda de ${limpio}`;
}

function aplicarTemaYPerfil() {
  const perfil = datos.perfil;
  const tema = obtenerTemaActivo(perfil);
  const { h, s } = hexToHsl(tema.top);
  const satFondo = s < 12 ? 4 : Math.min(18, Math.max(10, s * 0.32));

  const bg = hslToHex(h, satFondo, 6.2);
  const sidebar = hslToHex(h, satFondo, 8.2);
  const card = hslToHex(h, satFondo, 10.6);
  const surface = hslToHex(h, satFondo, 13.8);
  const surfaceHover = hslToHex(h, satFondo, 17.5);
  const text = hslToHex(h, Math.min(12, satFondo), 95);
  const textSoft = hslToHex(h, Math.min(14, satFondo), 68);
  const textMuted = hslToHex(h, Math.min(14, satFondo), 50);

  const blHsl = hexToHsl(tema.bl);
  const accentHover = hslToHex(blHsl.h, Math.min(92, blHsl.s + 6), Math.min(90, blHsl.l + 8));
  const { r, g, b } = hexToRgb(tema.bl);
  const accentText = luminanciaRelativa(tema.bl) > 0.35 ? hslToHex(h, 24, 9) : "#f8fafc";

  const root = document.documentElement.style;
  root.setProperty("--bg", bg);
  root.setProperty("--sidebar", sidebar);
  root.setProperty("--card", card);
  root.setProperty("--surface", surface);
  root.setProperty("--surface-hover", surfaceHover);
  root.setProperty("--text", text);
  root.setProperty("--text-soft", textSoft);
  root.setProperty("--text-muted", textMuted);
  root.setProperty("--accent", tema.bl);
  root.setProperty("--accent-hover", accentHover);
  root.setProperty("--accent-deep", tema.top);
  root.setProperty("--accent-mid", tema.br);
  root.setProperty("--accent-soft", `rgba(${r}, ${g}, ${b}, 0.14)`);
  root.setProperty("--accent-border", `rgba(${r}, ${g}, ${b}, 0.44)`);
  root.setProperty("--accent-glow", `rgba(${r}, ${g}, ${b}, 0.22)`);
  root.setProperty("--accent-text", accentText);

  const metaTheme = el("meta-theme-color");
  if (metaTheme) metaTheme.setAttribute("content", bg);

  const tituloAgenda = formatearTituloAgenda(perfil.nombre);
  el("brand-name").textContent = tituloAgenda;
  el("mobile-brand-name").textContent = tituloAgenda;
  document.title = `${tituloAgenda} — Panel diario y calendario 3D`;
  el("side-profile-name").textContent = perfil.nombre.trim() || "Personalizar perfil";
  el("side-profile-theme").textContent = tema.nombre;

  const previewEl = el("perfil-preview-titulo");
  if (previewEl) previewEl.textContent = tituloAgenda;

  aplicarAvatarEn(el("brand-mark"), perfil, SVG_CAL_BRAND);
  aplicarAvatarEn(el("side-avatar"), perfil, SVG_USER);
  aplicarAvatarEn(el("mobile-brand-mark"), perfil, SVG_USER);
}

function aplicarAvatarEn(contenedor, perfil, fallbackSvg) {
  if (!contenedor) return;
  contenedor.replaceChildren();
  contenedor.style.background = "";
  if (perfil.avatarId === "upload" && perfil.avatarCustom) {
    const img = document.createElement("img");
    img.src = perfil.avatarCustom;
    img.alt = "";
    contenedor.appendChild(img);
    return;
  }
  const av = AVATARES.find((a) => a.id === perfil.avatarId);
  if (av) {
    contenedor.style.background = av.bg;
    contenedor.textContent = av.emoji;
    return;
  }
  contenedor.innerHTML = fallbackSvg;
}

function claveFecha(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parsearFecha(clave) {
  const [y, m, d] = clave.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function sumarDias(clave, cantidad) {
  const f = parsearFecha(clave);
  f.setDate(f.getDate() + cantidad);
  return claveFecha(f);
}

function diasEntre(desde, hasta) {
  return Math.round((parsearFecha(hasta) - parsearFecha(desde)) / 86400000);
}

function formatearFechaLarga(clave) {
  const t = new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(parsearFecha(clave));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function formatearCorta(clave) {
  const [, m, d] = clave.split("-");
  return `${Number(d)}/${Number(m)}`;
}

function horaActual() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function crearId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function contarPalabras(texto) {
  const limpio = (texto || "").trim();
  return limpio ? limpio.split(/\s+/).length : 0;
}

function describirCiclo(inicio, limite, terminadaEn) {
  const partes = [`Inicio ${formatearCorta(inicio)}`];
  if (limite) partes.push(`Límite ${formatearCorta(limite)}`);
  if (terminadaEn) {
    const dur = Math.max(0, diasEntre(inicio, terminadaEn));
    const sufijo = dur === 0 ? "mismo día" : dur === 1 ? "1 día" : `${dur} días`;
    partes.push(`Terminó ${formatearCorta(terminadaEn)} (${sufijo})`);
    if (limite) {
      partes.push(terminadaEn <= limite ? "a tiempo" : `con retraso (+${diasEntre(limite, terminadaEn)}d)`);
    }
  } else if (limite && hoyClave > limite) {
    partes.push(`vencida hace ${diasEntre(limite, hoyClave)}d`);
  }
  return partes.join(" · ");
}

function normalizarDatos(obj) {
  const tareas = Array.isArray(obj && obj.tareas) ? obj.tareas.map((t) => {
    const tipo = t.tipo === "diaria" || t.tipo === "rango" ? t.tipo : "puntual";
    const fechaInicio = REGEX_FECHA.test(t.fechaInicio) ? t.fechaInicio : (REGEX_FECHA.test(t.fecha) ? t.fecha : hoyClave);
    const fechaFin = tipo === "rango"
      ? (REGEX_FECHA.test(t.fechaFin) && t.fechaFin >= fechaInicio ? t.fechaFin : fechaInicio)
      : (REGEX_FECHA.test(t.fechaFin) && t.fechaFin >= fechaInicio ? t.fechaFin : null);
    return {
      id: String(t.id || crearId()),
      hora: typeof t.hora === "string" && /^\d{2}:\d{2}$/.test(t.hora) ? t.hora : "08:00",
      texto: String(t.texto || "").trim().slice(0, 90),
      tipo,
      categoria: CATEGORIAS_TAREA.includes(t.categoria) ? t.categoria : "General",
      fechaInicio,
      fechaFin,
      completadaEn: REGEX_FECHA.test(t.completadaEn) ? t.completadaEn : null
    };
  }).filter((t) => t.texto.length > 0) : [];

  const hechasDiarias = {};
  if (obj && obj.hechasDiarias && typeof obj.hechasDiarias === "object") {
    for (const [clave, ids] of Object.entries(obj.hechasDiarias)) {
      if (REGEX_FECHA.test(clave) && Array.isArray(ids)) {
        hechasDiarias[clave] = ids.map(String);
      }
    }
  }

  const notas = {};
  if (obj && obj.notas && typeof obj.notas === "object") {
    for (const [clave, val] of Object.entries(obj.notas)) {
      if (!REGEX_FECHA.test(clave)) continue;
      if (typeof val === "string" && val.trim()) {
        notas[clave] = { texto: val.slice(0, 2000), creadaEn: clave, actualizadaEn: clave };
      } else if (val && typeof val === "object" && typeof val.texto === "string" && val.texto.trim()) {
        notas[clave] = {
          texto: val.texto.slice(0, 2000),
          creadaEn: REGEX_FECHA.test(val.creadaEn) ? val.creadaEn : clave,
          actualizadaEn: REGEX_FECHA.test(val.actualizadaEn) ? val.actualizadaEn : clave
        };
      }
    }
  }

  const elaborados = Array.isArray(obj && obj.elaborados) ? obj.elaborados.map((item) => {
    const fechaInicio = REGEX_FECHA.test(item.fechaInicio)
      ? item.fechaInicio
      : (REGEX_FECHA.test(item.fecha) ? item.fecha : hoyClave);
    const fechaLimite = REGEX_FECHA.test(item.fechaLimite) && item.fechaLimite >= fechaInicio
      ? item.fechaLimite
      : null;
    const terminadaEn = REGEX_FECHA.test(item.terminadaEn) ? item.terminadaEn : null;
    return {
      id: String(item.id || crearId()),
      fechaInicio,
      fechaLimite,
      terminadaEn,
      hora: typeof item.hora === "string" && /^\d{2}:\d{2}$/.test(item.hora) ? item.hora : "12:00",
      titulo: String(item.titulo || "").trim().slice(0, 90),
      categoria: CATEGORIAS_ELAB.includes(item.categoria) ? item.categoria : "Proyecto",
      detalle: String(item.detalle || "").trim().slice(0, 400)
    };
  }).filter((item) => item.titulo.length > 0) : [];

  const rawPerfil = obj && obj.perfil && typeof obj.perfil === "object" ? obj.perfil : {};
  const temaValido = rawPerfil.temaId === "custom" || TEMAS.some((t) => t.id === rawPerfil.temaId);
  const avatarCustom = typeof rawPerfil.avatarCustom === "string" && rawPerfil.avatarCustom.startsWith("data:image/")
    ? rawPerfil.avatarCustom
    : null;
  const avatarValido = (rawPerfil.avatarId === "upload" && avatarCustom) ||
    rawPerfil.avatarId === "default" ||
    AVATARES.some((a) => a.id === rawPerfil.avatarId);

  const perfil = {
    nombre: typeof rawPerfil.nombre === "string" ? rawPerfil.nombre.slice(0, 40) : "",
    temaId: temaValido ? rawPerfil.temaId : "verde-bosque",
    colorCustom: REGEX_HEX.test(rawPerfil.colorCustom) ? rawPerfil.colorCustom : "#2a5a21",
    avatarId: avatarValido ? rawPerfil.avatarId : "default",
    avatarCustom
  };

  return { tareas, hechasDiarias, notas, elaborados, perfil };
}

function cargarDatos() {
  const vacio = { tareas: [], hechasDiarias: {}, notas: {}, elaborados: [], perfil: perfilPorDefecto() };
  try {
    const rawV5 = localStorage.getItem(STORAGE_KEY);
    if (rawV5) return normalizarDatos(JSON.parse(rawV5));

    for (const key of LEGACY_KEYS) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      let migrado;
      if (key === "mis_tareas_semanales_v1") {
        const hechasV1 = parsed && parsed.hechas && typeof parsed.hechas === "object" ? parsed.hechas : {};
        const tareasMigradas = (Array.isArray(parsed && parsed.tareas) ? parsed.tareas : []).map((t) => {
          const tipo = t.tipo === "diaria" ? "diaria" : "puntual";
          const fechaInicio = t.fecha || hoyClave;
          const completadaEn = tipo === "puntual" && Array.isArray(hechasV1[fechaInicio]) && hechasV1[fechaInicio].includes(t.id)
            ? fechaInicio
            : null;
          return { id: t.id || crearId(), hora: t.hora || "08:00", texto: t.texto || "", tipo, categoria: "General", fechaInicio, fechaFin: null, completadaEn };
        });
        migrado = normalizarDatos({ tareas: tareasMigradas, hechasDiarias: hechasV1, notas: {}, elaborados: [], perfil: perfilPorDefecto() });
      } else {
        migrado = normalizarDatos(parsed);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrado));
      return migrado;
    }
  } catch {
    return vacio;
  }
  return vacio;
}

let datos = cargarDatos();

function guardarDatos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
  } catch {
    mostrarToast("No se pudo guardar en este navegador (espacio lleno).");
  }
}

function mostrarToast(texto) {
  const toast = el("toast");
  clearTimeout(timerToast);
  toast.textContent = texto;
  toast.hidden = false;
  timerToast = setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

function crearPunto(tipo) {
  const i = document.createElement("i");
  i.className = `dot ${tipo}`;
  return i;
}

function obtenerNotaObj(clave) {
  const n = datos.notas[clave];
  if (!n || !n.texto || !n.texto.trim()) return null;
  return n;
}

function evaluarDia(clave) {
  const activas = [];
  const ciclo = [];
  const eventosCal = [];
  let iniciosCount = 0;
  let limitesCount = 0;

  for (const t of datos.tareas) {
    if (t.tipo === "diaria") {
      if (t.fechaInicio <= clave) {
        const hechas = datos.hechasDiarias[clave] || [];
        const completada = hechas.includes(t.id);
        activas.push({ tarea: t, completada, esInicio: clave === t.fechaInicio, esLimite: false, arrastrada: false, vencida: false });
      }
      continue;
    }

    const fin = t.tipo === "rango" ? (t.fechaFin && t.fechaFin >= t.fechaInicio ? t.fechaFin : t.fechaInicio) : (t.fechaFin || t.fechaInicio);
    const esInicio = clave === t.fechaInicio;
    const esLimite = t.tipo === "rango" && clave === fin;
    const terminadaHoy = t.completadaEn === clave;
    const tieneRango = t.tipo === "rango" || (t.fechaFin && t.fechaFin > t.fechaInicio);

    if (esInicio) iniciosCount++;
    if (esLimite) limitesCount++;

    if (t.completadaEn) {
      if (terminadaHoy) {
        activas.push({ tarea: t, completada: true, esInicio, esLimite, arrastrada: clave > t.fechaInicio, vencida: false });
        const sub = esInicio ? `✓ ${t.texto}` : `✓ Fin: ${t.texto}`;
        eventosCal.push({ cls: "ok", texto: sub, titulo: `${t.texto} (${describirCiclo(t.fechaInicio, tieneRango ? fin : null, t.completadaEn)})` });
      } else if (esInicio || esLimite || (clave > t.fechaInicio && clave < t.completadaEn)) {
        ciclo.push({ tarea: t, esInicio, esLimite, terminadaEn: t.completadaEn });
        if (esInicio) {
          eventosCal.push({ cls: "inicio", texto: `▶ ${t.texto}`, titulo: `Iniciada el ${formatearCorta(t.fechaInicio)} · Terminó el ${formatearCorta(t.completadaEn)}` });
        } else if (esLimite) {
          eventosCal.push({ cls: "limite", texto: `⚑ ${t.texto}`, titulo: `Fecha límite · Cerrada el ${formatearCorta(t.completadaEn)}` });
        }
      }
      continue;
    }

    const enRangoActivo = tieneRango
      ? (clave >= t.fechaInicio && clave <= fin)
      : clave === t.fechaInicio;
    const vencidaHoy = tieneRango && fin < hoyClave && clave === hoyClave;

    if (enRangoActivo || vencidaHoy) {
      const vencida = tieneRango && fin < hoyClave;
      activas.push({
        tarea: t,
        completada: false,
        esInicio,
        esLimite,
        arrastrada: clave > t.fechaInicio,
        vencida
      });

      if (esLimite) {
        eventosCal.push({ cls: "limite", texto: `⚑ ${t.texto}`, titulo: `Fecha límite: ${formatearCorta(fin)} (Inició ${formatearCorta(t.fechaInicio)})` });
      } else if (esInicio) {
        eventosCal.push({ cls: "inicio", texto: `▶ ${t.texto}`, titulo: tieneRango ? `Inicio · Límite ${formatearCorta(fin)}` : "Programada hoy" });
      } else if (vencidaHoy) {
        eventosCal.push({ cls: "limite", texto: `⚑ ${t.texto}`, titulo: `Vencida (límite ${formatearCorta(fin)})` });
      } else {
        eventosCal.push({ cls: "pend", texto: `• ${t.texto}`, titulo: `En curso (${formatearCorta(t.fechaInicio)} → ${formatearCorta(fin)})` });
      }
    }
  }

  activas.sort((a, b) => a.tarea.hora.localeCompare(b.tarea.hora) || a.tarea.texto.localeCompare(b.tarea.texto));

  const elabHoy = [];
  for (const e of datos.elaborados) {
    const esInicio = clave === e.fechaInicio;
    const esLimite = Boolean(e.fechaLimite && clave === e.fechaLimite);
    const esFin = Boolean(e.terminadaEn && clave === e.terminadaEn);
    const enCurso = Boolean(e.fechaLimite && !e.terminadaEn && clave > e.fechaInicio && clave < e.fechaLimite);

    if (esInicio || esLimite || esFin || enCurso) {
      elabHoy.push({ entry: e, esInicio, esLimite, esFin, enCurso });
      if (esInicio && !e.terminadaEn) iniciosCount++;
      if (esLimite) limitesCount++;

      if (esFin) {
        eventosCal.push({ cls: "ok", texto: `✓ ${e.titulo}`, titulo: `Elaborado · ${describirCiclo(e.fechaInicio, e.fechaLimite, e.terminadaEn)}` });
      } else if (esLimite) {
        eventosCal.push({ cls: "limite", texto: `⚑ ${e.titulo}`, titulo: `Límite de avance · Inicio ${formatearCorta(e.fechaInicio)}` });
      } else if (esInicio) {
        eventosCal.push({ cls: "elab", texto: `▶ ${e.titulo}`, titulo: `Elaborado iniciado (${e.categoria})${e.fechaLimite ? ` · Límite ${formatearCorta(e.fechaLimite)}` : ""}` });
      }
    }
  }

  const hechasLista = activas.filter((x) => x.completada);
  const pendLista = activas.filter((x) => !x.completada);
  const total = activas.length;
  const hechas = hechasLista.length;
  const pendientes = pendLista.length;
  const pct = total === 0 ? 0 : Math.round((hechas / total) * 100);
  const notaObj = obtenerNotaObj(clave);

  if (notaObj) {
    eventosCal.push({ cls: "nota", texto: notaObj.texto.replace(/\s+/g, " "), titulo: `Nota (iniciada ${formatearCorta(notaObj.creadaEn)})` });
  }

  return {
    activas,
    hechasLista,
    pendLista,
    ciclo,
    elabHoy,
    eventosCal,
    total,
    hechas,
    pendientes,
    iniciosCount,
    limitesCount,
    pct,
    notaObj,
    tieneNota: Boolean(notaObj)
  };
}

function cambiarVista(nombre) {
  const destino = vistaEls[nombre] ? nombre : "hoy";
  if (destino === "ajustes" && vistaActiva !== "ajustes") {
    vistaAnterior = vistaActiva;
  }
  vistaActiva = destino;
  for (const [key, section] of Object.entries(vistaEls)) {
    section.hidden = key !== vistaActiva;
  }
  for (const btn of document.querySelectorAll("[data-vista]")) {
    const activo = btn.dataset.vista === vistaActiva;
    btn.classList.toggle("activo", activo);
    if (activo) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  }
  if (vistaActiva === "calendario") {
    const f = parsearFecha(fechaSeleccionada);
    vistaAnio = f.getFullYear();
    vistaMes = f.getMonth();
  }
  renderizarTodo();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function seleccionarFecha(clave) {
  fechaSeleccionada = clave;
  const f = parsearFecha(clave);
  vistaAnio = f.getFullYear();
  vistaMes = f.getMonth();
  el("t-inicio").value = clave;
  el("eh-inicio").value = clave;
  el("ei-inicio").value = clave;
  if (el("t-tipo").value === "rango" && (!el("t-fin").value || el("t-fin").value < clave)) {
    el("t-fin").value = sumarDias(clave, 2);
  }
  renderizarTodo();
}

function alternarTarea(tarea, clave) {
  if (tarea.tipo === "diaria") {
    const set = new Set(datos.hechasDiarias[clave] || []);
    const marcar = !set.has(tarea.id);
    if (marcar) set.add(tarea.id);
    else set.delete(tarea.id);
    datos.hechasDiarias[clave] = Array.from(set);
    guardarDatos();
    renderizarTodo();
    mostrarToast(marcar ? "Actividad marcada como terminada." : "Actividad devuelta a pendientes.");
    return;
  }

  if (tarea.completadaEn === clave) {
    tarea.completadaEn = null;
    mostrarToast("Actividad devuelta a pendientes.");
  } else {
    tarea.completadaEn = clave;
    mostrarToast(`Terminada el ${formatearCorta(clave)} (inició ${formatearCorta(tarea.fechaInicio)}).`);
  }
  guardarDatos();
  renderizarTodo();
}

function alternarElaborado(entry, clave) {
  if (entry.terminadaEn) {
    entry.terminadaEn = null;
    mostrarToast("Avance marcado en curso.");
  } else {
    entry.terminadaEn = clave;
    mostrarToast(`Avance terminado el ${formatearCorta(clave)}.`);
  }
  guardarDatos();
  renderizarTodo();
}

function eliminarTarea(id) {
  datos.tareas = datos.tareas.filter((t) => t.id !== id);
  for (const clave of Object.keys(datos.hechasDiarias)) {
    datos.hechasDiarias[clave] = datos.hechasDiarias[clave].filter((x) => x !== id);
  }
  guardarDatos();
  renderizarTodo();
  mostrarToast("Actividad eliminada.");
}

function eliminarElaborado(id) {
  datos.elaborados = datos.elaborados.filter((x) => x.id !== id);
  guardarDatos();
  renderizarTodo();
  mostrarToast("Avance eliminado.");
}

function crearElementoTarea(item, clave) {
  const t = item.tarea;
  const li = document.createElement("li");
  li.className = "task-item";
  if (item.completada) li.classList.add("hecha");
  else if (item.vencida) li.classList.add("vencida");
  else if (item.arrastrada) li.classList.add("arrastrada");

  const check = document.createElement("button");
  check.type = "button";
  check.className = "check-btn";
  check.innerHTML = SVG_CHECK;
  check.setAttribute("aria-label", item.completada ? `Desmarcar ${t.texto}` : `Completar ${t.texto}`);
  check.addEventListener("click", () => alternarTarea(t, clave));

  const body = document.createElement("div");
  body.className = "task-body";

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = t.texto;

  const meta = document.createElement("div");
  meta.className = "meta-row";

  const horaTag = document.createElement("span");
  horaTag.className = "tag hora";
  horaTag.textContent = t.hora;
  meta.appendChild(horaTag);

  const catTag = document.createElement("span");
  catTag.className = "tag cat";
  catTag.textContent = t.categoria;
  meta.appendChild(catTag);

  if (t.tipo === "diaria") {
    const b = document.createElement("span");
    b.className = "tag diaria";
    b.textContent = "Diaria";
    meta.appendChild(b);
  } else {
    if (item.esInicio) {
      const b = document.createElement("span");
      b.className = "tag inicio";
      b.textContent = `▶ Inicio ${formatearCorta(t.fechaInicio)}`;
      meta.appendChild(b);
    }
    if (t.tipo === "rango" && t.fechaFin) {
      const b = document.createElement("span");
      b.className = item.vencida && !item.completada ? "tag limite" : "tag rango";
      b.textContent = item.esLimite ? "⚑ Límite hoy" : `⚑ Límite ${formatearCorta(t.fechaFin)}`;
      meta.appendChild(b);
    }
    if (item.arrastrada && !item.completada) {
      const b = document.createElement("span");
      b.className = "tag arrastre";
      b.textContent = item.vencida ? "Vencida" : "Arrastrada";
      meta.appendChild(b);
    }
  }

  body.append(title, meta);

  if (t.tipo !== "diaria") {
    const cicloTxt = document.createElement("span");
    cicloTxt.className = "ciclo-line";
    cicloTxt.textContent = describirCiclo(t.fechaInicio, t.tipo === "rango" ? t.fechaFin : null, t.completadaEn);
    body.appendChild(cicloTxt);
  }

  const actions = document.createElement("div");
  actions.className = "item-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "icon-act";
  editBtn.innerHTML = SVG_EDIT;
  editBtn.setAttribute("aria-label", `Editar ${t.texto}`);
  editBtn.addEventListener("click", () => abrirModalTarea(t, clave));

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "icon-act del";
  delBtn.innerHTML = SVG_TRASH;
  delBtn.setAttribute("aria-label", `Eliminar ${t.texto}`);
  delBtn.addEventListener("click", () => eliminarTarea(t.id));

  actions.append(editBtn, delBtn);
  li.append(check, body, actions);
  return li;
}

function crearElementoCiclo(item) {
  const t = item.tarea;
  const li = document.createElement("li");
  li.className = "task-item ciclo";

  const body = document.createElement("div");
  body.className = "task-body";

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = t.texto;

  const meta = document.createElement("div");
  meta.className = "meta-row";
  if (item.esInicio) {
    const b = document.createElement("span");
    b.className = "tag inicio";
    b.textContent = "▶ Empezó aquí";
    meta.appendChild(b);
  }
  if (item.esLimite) {
    const b = document.createElement("span");
    b.className = "tag limite";
    b.textContent = "⚑ Fecha límite";
    meta.appendChild(b);
  }
  const doneTag = document.createElement("span");
  doneTag.className = "tag hecha-otro";
  doneTag.textContent = `✓ Terminó ${formatearCorta(item.terminadaEn)}`;
  meta.appendChild(doneTag);

  const info = document.createElement("span");
  info.className = "ciclo-line";
  info.textContent = describirCiclo(t.fechaInicio, t.tipo === "rango" ? t.fechaFin : null, item.terminadaEn);

  body.append(title, meta, info);

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "icon-act";
  editBtn.innerHTML = SVG_EDIT;
  editBtn.setAttribute("aria-label", `Editar ${t.texto}`);
  editBtn.addEventListener("click", () => abrirModalTarea(t, fechaSeleccionada));

  li.append(body, editBtn);
  return li;
}

function crearElementoElaborado(wrap, clave) {
  const entry = wrap.entry;
  const li = document.createElement("li");
  li.className = "elab-item";
  if (entry.terminadaEn) li.classList.add("hecha");

  const check = document.createElement("button");
  check.type = "button";
  check.className = "check-btn";
  check.innerHTML = SVG_CHECK;
  check.setAttribute("aria-label", entry.terminadaEn ? `Reabrir ${entry.titulo}` : `Marcar terminado ${entry.titulo}`);
  check.addEventListener("click", () => alternarElaborado(entry, clave));

  const body = document.createElement("div");
  body.className = "elab-body";

  const meta = document.createElement("div");
  meta.className = "meta-row";
  const cat = document.createElement("span");
  cat.className = "tag elab";
  cat.textContent = entry.categoria;
  meta.appendChild(cat);

  if (wrap.esInicio) {
    const b = document.createElement("span");
    b.className = "tag inicio";
    b.textContent = "▶ Inicio";
    meta.appendChild(b);
  }
  if (wrap.esLimite) {
    const b = document.createElement("span");
    b.className = "tag limite";
    b.textContent = "⚑ Límite";
    meta.appendChild(b);
  }
  if (wrap.esFin) {
    const b = document.createElement("span");
    b.className = "tag hecha-otro";
    b.textContent = "✓ Terminado";
    meta.appendChild(b);
  }

  const titulo = document.createElement("strong");
  titulo.className = "elab-title";
  titulo.textContent = entry.titulo;

  const ciclo = document.createElement("span");
  ciclo.className = "ciclo-line";
  ciclo.textContent = describirCiclo(entry.fechaInicio, entry.fechaLimite, entry.terminadaEn);

  body.append(meta, titulo, ciclo);

  if (entry.detalle) {
    const det = document.createElement("p");
    det.className = "elab-detail";
    det.textContent = entry.detalle;
    body.appendChild(det);
  }

  const actions = document.createElement("div");
  actions.className = "item-actions";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "icon-act";
  edit.innerHTML = SVG_EDIT;
  edit.setAttribute("aria-label", `Editar ${entry.titulo}`);
  edit.addEventListener("click", () => abrirModalElab(entry));

  const del = document.createElement("button");
  del.type = "button";
  del.className = "icon-act del";
  del.innerHTML = SVG_TRASH;
  del.setAttribute("aria-label", `Eliminar ${entry.titulo}`);
  del.addEventListener("click", () => eliminarElaborado(entry.id));

  actions.append(edit, del);
  li.append(check, body, actions);
  return li;
}

function calcularRacha() {
  let racha = 0;
  for (let i = 0; i < 365; i++) {
    const clave = sumarDias(hoyClave, -i);
    const res = evaluarDia(clave);
    if (res.hechas > 0 || res.tieneNota || res.elabHoy.some((x) => x.esInicio || x.esFin)) racha++;
    else if (i > 0) break;
  }
  return racha;
}

function estadisticasMes(anio, mes) {
  const diasMes = new Date(anio, mes + 1, 0).getDate();
  let hechas = 0;
  let pendientes = 0;
  let inicios = 0;
  let limites = 0;
  let diasNotas = 0;
  let elaborados = 0;
  for (let d = 1; d <= diasMes; d++) {
    const clave = `${anio}-${String(mes + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const res = evaluarDia(clave);
    hechas += res.hechas;
    pendientes += res.pendientes;
    inicios += res.iniciosCount;
    limites += res.limitesCount;
    if (res.tieneNota) diasNotas++;
    elaborados += res.elabHoy.filter((x) => x.esInicio || x.esFin).length;
  }
  const total = hechas + pendientes;
  const pct = total === 0 ? 0 : Math.round((hechas / total) * 100);
  return { hechas, pendientes, inicios, limites, diasNotas, elaborados, total, pct };
}

function renderizarSidebar() {
  const hoyRes = evaluarDia(hoyClave);
  el("side-hoy-pct").textContent = `${hoyRes.pct}%`;
  el("side-hoy-bar").style.width = `${hoyRes.pct}%`;
  el("side-hoy-sub").textContent = hoyRes.pendientes === 0
    ? (hoyRes.total > 0 ? "Todo al día hoy" : "Sin pendientes hoy")
    : `${hoyRes.pendientes} pendiente${hoyRes.pendientes === 1 ? "" : "s"} hoy`;

  const hoyObj = parsearFecha(hoyClave);
  const mesActual = hoyObj.getMonth();
  const anioActual = hoyObj.getFullYear();
  const stMes = estadisticasMes(anioActual, mesActual);
  el("side-cal-mes").textContent = MESES_CORTOS[mesActual];
  el("side-cal-sub").textContent = `${stMes.limites} límite${stMes.limites === 1 ? "" : "s"} · ${stMes.inicios} inicio${stMes.inicios === 1 ? "" : "s"}`;

  const miniCal = el("side-cal-mini");
  miniCal.replaceChildren();
  const offset = (new Date(anioActual, mesActual, 1, 12, 0, 0, 0).getDay() + 6) % 7;
  const diasMes = new Date(anioActual, mesActual + 1, 0).getDate();
  for (let i = 0; i < offset; i++) {
    const c = document.createElement("span");
    c.className = "mc-cell vacio";
    miniCal.appendChild(c);
  }
  for (let d = 1; d <= Math.min(diasMes, 35 - offset); d++) {
    const clave = `${anioActual}-${String(mesActual + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const r = evaluarDia(clave);
    const c = document.createElement("span");
    c.className = "mc-cell";
    if (clave === hoyClave) c.classList.add("es-hoy");
    else if (r.limitesCount > 0) c.classList.add("has-lim");
    else if (r.hechas > 0) c.classList.add("has-ok");
    else if (r.pendientes > 0) c.classList.add("has-pend");
    else if (r.elabHoy.length > 0) c.classList.add("has-elab");
    else if (r.tieneNota) c.classList.add("has-nota");
    miniCal.appendChild(c);
  }

  const totalNotas = Object.keys(datos.notas).length;
  const totalElab = datos.elaborados.length;
  const totalTareas = datos.tareas.length;
  const totalReg = totalNotas + totalElab + totalTareas;
  el("side-hist-count").textContent = String(totalReg);
  el("side-hist-sub").textContent = totalReg === 0
    ? "Sin registros aún"
    : `${totalTareas} tareas · ${totalNotas} notas · ${totalElab} elab`;

  const bars = el("side-hist-bars").querySelectorAll(".mhb");
  const maxVal = Math.max(1, totalTareas, stMes.limites, totalNotas, totalElab);
  const vals = [totalTareas, stMes.limites, totalNotas, totalElab];
  bars.forEach((bar, i) => {
    bar.style.height = `${Math.max(18, Math.round((vals[i] / maxVal) * 100))}%`;
  });

  const racha = calcularRacha();
  el("side-racha").textContent = `${racha} ${racha === 1 ? "día" : "días"}`;
  el("side-mes-pct").textContent = `${stMes.pct}%`;
}

function renderizarNotaMeta(metaEl, estadoEl, notaObj) {
  if (!notaObj) {
    estadoEl.textContent = "Vacía";
    estadoEl.classList.remove("guardada");
    metaEl.textContent = "0 palabras";
    return;
  }
  const p = contarPalabras(notaObj.texto);
  estadoEl.textContent = "Guardada";
  estadoEl.classList.add("guardada");
  const fechas = notaObj.creadaEn === notaObj.actualizadaEn
    ? `Iniciada el ${formatearCorta(notaObj.creadaEn)}`
    : `Iniciada ${formatearCorta(notaObj.creadaEn)} · Editada ${formatearCorta(notaObj.actualizadaEn)}`;
  metaEl.textContent = `${p} ${p === 1 ? "palabra" : "palabras"} · ${fechas}`;
}

function renderizarHoy() {
  const res = evaluarDia(fechaSeleccionada);
  el("hoy-fecha-titulo").textContent = fechaSeleccionada === hoyClave
    ? "Hoy"
    : `Día ${formatearCorta(fechaSeleccionada)}`;
  el("hoy-fecha-sub").textContent = `${formatearFechaLarga(fechaSeleccionada)} · ${res.hechas} terminadas, ${res.pendientes} pendientes`;
  el("hoy-btn-volver").hidden = fechaSeleccionada === hoyClave;

  el("kpi-arco").style.strokeDashoffset = String(CIRC * (1 - res.pct / 100));
  el("kpi-arco").style.stroke = res.total === 0 ? "var(--border-strong)" : res.pct >= 45 ? "var(--accent)" : "var(--amber)";
  el("kpi-pct").textContent = `${res.pct}%`;
  el("kpi-completadas").textContent = `${res.hechas} / ${res.total}`;
  el("kpi-tareas-sub").textContent = res.pendientes > 0 ? `${res.pendientes} por terminar` : res.total > 0 ? "Todo completado" : "Sin actividades";

  el("kpi-notas-estado").textContent = res.tieneNota ? "Guardada" : "Vacía";
  el("kpi-notas-sub").textContent = res.notaObj
    ? `${contarPalabras(res.notaObj.texto)} palabras · desde ${formatearCorta(res.notaObj.creadaEn)}`
    : "0 palabras";

  const elabCount = res.elabHoy.length;
  el("kpi-elab-count").textContent = String(elabCount);
  el("kpi-elab-sub").textContent = elabCount === 1 ? "1 avance vinculado" : `${elabCount} avances vinculados`;

  el("hoy-titulo-lista").textContent = fechaSeleccionada === hoyClave
    ? "Actividades de hoy"
    : `Actividades del ${formatearCorta(fechaSeleccionada)}`;
  el("hoy-conteo-lista").textContent = `${res.hechas} de ${res.total} terminadas`;

  const listaEl = el("hoy-lista");
  listaEl.replaceChildren();
  const filtradas = res.activas.filter((item) => {
    if (hoyFiltro === "pendientes") return !item.completada;
    if (hoyFiltro === "hechas") return item.completada;
    return true;
  });

  if (filtradas.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = res.total === 0
      ? "No hay actividades para este día. Agregá una con su fecha de inicio y límite arriba."
      : hoyFiltro === "pendientes"
        ? "No quedan pendientes en este día."
        : "Todavía no marcaste actividades terminadas hoy.";
    listaEl.appendChild(empty);
  } else {
    for (const item of filtradas) {
      listaEl.appendChild(crearElementoTarea(item, fechaSeleccionada));
    }
  }

  const notaInput = el("hoy-nota-texto");
  if (document.activeElement !== notaInput) {
    notaInput.value = res.notaObj ? res.notaObj.texto : "";
  }
  renderizarNotaMeta(el("hoy-nota-fechas"), el("hoy-nota-estado"), res.notaObj);
  el("hoy-nota-meta").textContent = res.notaObj ? `${contarPalabras(res.notaObj.texto)} palabras` : "0 palabras";

  const elabEl = el("hoy-elab-lista");
  elabEl.replaceChildren();
  for (const wrap of res.elabHoy) {
    elabEl.appendChild(crearElementoElaborado(wrap, fechaSeleccionada));
  }

  const strip = el("semana-strip");
  strip.replaceChildren();
  for (let i = 6; i >= 0; i--) {
    const clave = sumarDias(hoyClave, -i);
    const f = parsearFecha(clave);
    const r = evaluarDia(clave);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "week-day";
    btn.dataset.tilt = "week";
    if (clave === hoyClave) btn.classList.add("es-hoy");
    if (clave === fechaSeleccionada) btn.classList.add("seleccionado");

    const name = document.createElement("span");
    name.className = "wd-name";
    name.textContent = DIAS[f.getDay()];

    const num = document.createElement("span");
    num.className = "wd-num";
    num.textContent = String(f.getDate());

    const bar = document.createElement("div");
    bar.className = "wd-bar";
    const fill = document.createElement("div");
    fill.className = "wd-fill";
    fill.style.width = `${r.pct}%`;
    bar.appendChild(fill);

    const dots = document.createElement("div");
    dots.className = "wd-dots";
    if (r.iniciosCount > 0) dots.appendChild(crearPunto("inicio"));
    if (r.limitesCount > 0) dots.appendChild(crearPunto("limite"));
    if (r.hechas > 0) dots.appendChild(crearPunto("ok"));
    if (r.tieneNota) dots.appendChild(crearPunto("nota"));
    if (r.elabHoy.length > 0) dots.appendChild(crearPunto("elab"));

    const pct = document.createElement("span");
    pct.className = "wd-pct";
    pct.textContent = r.total > 0 ? `${r.pct}%` : "—";

    btn.append(name, num, bar, dots, pct);
    btn.addEventListener("click", () => seleccionarFecha(clave));
    strip.appendChild(btn);
  }
}

function filtrarEventosCal(res) {
  return res.eventosCal.filter((ev) => {
    if (calFiltro === "todo") return true;
    if (calFiltro === "inicios") return ev.cls === "inicio" || (ev.cls === "elab" && ev.texto.startsWith("▶"));
    if (calFiltro === "limites") return ev.cls === "limite";
    if (calFiltro === "hechas") return ev.cls === "ok";
    if (calFiltro === "pendientes") return ev.cls === "pend" || ev.cls === "limite";
    if (calFiltro === "notas") return ev.cls === "nota";
    if (calFiltro === "elaborado") return ev.cls === "elab" || ev.titulo.startsWith("Elaborado") || ev.titulo.startsWith("Límite de avance");
    return true;
  });
}

function renderizarCalendario() {
  el("cal-titulo").textContent = `${MESES[vistaMes]} ${vistaAnio}`;
  el("cal-input-mes").value = `${vistaAnio}-${String(vistaMes + 1).padStart(2, "0")}`;

  const st = estadisticasMes(vistaAnio, vistaMes);
  el("cal-stat-inicios").textContent = String(st.inicios);
  el("cal-stat-limites").textContent = String(st.limites);
  el("cal-stat-hechas").textContent = String(st.hechas);
  el("cal-stat-pend").textContent = String(st.pendientes);
  el("cal-stat-notas").textContent = String(st.diasNotas);
  el("cal-stat-elab").textContent = String(st.elaborados);

  el("cal-modo-mes").classList.toggle("activo", calModo === "mes");
  el("cal-modo-lista").classList.toggle("activo", calModo === "lista");
  el("cal-grid-wrap").hidden = calModo !== "mes";
  el("cal-lista-mes-wrap").hidden = calModo !== "lista";

  if (calModo === "mes") renderizarCuadriculaMes();
  else renderizarListaMes();

  renderizarInspector();
}

function renderizarCuadriculaMes() {
  const grid = el("cal-grid");
  grid.replaceChildren();

  const primerDia = new Date(vistaAnio, vistaMes, 1, 12, 0, 0, 0);
  const offset = (primerDia.getDay() + 6) % 7;
  const diasEnMes = new Date(vistaAnio, vistaMes + 1, 0).getDate();
  const totalCeldas = Math.ceil((offset + diasEnMes) / 7) * 7;

  for (let i = 0; i < totalCeldas; i++) {
    const f = new Date(vistaAnio, vistaMes, 1 - offset + i, 12, 0, 0, 0);
    const clave = claveFecha(f);
    const otroMes = f.getMonth() !== vistaMes;
    const res = evaluarDia(clave);
    const pills = filtrarEventosCal(res);

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cal-cell";
    cell.dataset.tilt = "cell";
    if (otroMes) cell.classList.add("otro-mes");
    if (clave === hoyClave) cell.classList.add("es-hoy");
    if (clave === fechaSeleccionada) cell.classList.add("seleccionado");

    const top = document.createElement("div");
    top.className = "cal-cell-top";

    const num = document.createElement("span");
    num.className = "cal-day-num";
    num.textContent = String(f.getDate());

    const badges = document.createElement("div");
    badges.className = "cal-badges";
    if (res.iniciosCount > 0) badges.appendChild(crearPunto("inicio"));
    if (res.limitesCount > 0) badges.appendChild(crearPunto("limite"));
    if (res.hechas > 0) badges.appendChild(crearPunto("ok"));
    if (res.tieneNota) badges.appendChild(crearPunto("nota"));
    if (res.elabHoy.length > 0) badges.appendChild(crearPunto("elab"));

    top.append(num, badges);
    cell.appendChild(top);

    if (pills.length > 0) {
      const previews = document.createElement("div");
      previews.className = "cal-previews";
      for (const p of pills.slice(0, 3)) {
        const span = document.createElement("span");
        span.className = `cal-pill ${p.cls}`;
        span.textContent = p.texto;
        span.title = p.titulo;
        previews.appendChild(span);
      }
      if (pills.length > 3) {
        const more = document.createElement("span");
        more.className = "cal-more";
        more.textContent = `+${pills.length - 3} más`;
        previews.appendChild(more);
      }
      cell.appendChild(previews);
    }

    if (res.total > 0) {
      const prog = document.createElement("div");
      prog.className = "cal-progress";
      const fill = document.createElement("div");
      fill.className = "cal-progress-fill";
      fill.style.width = `${res.pct}%`;
      prog.appendChild(fill);
      cell.appendChild(prog);
    }

    cell.setAttribute("aria-label", `${formatearFechaLarga(clave)}: ${res.iniciosCount} inicios, ${res.limitesCount} límites, ${res.hechas} terminadas${res.tieneNota ? ", con nota" : ""}`);
    cell.addEventListener("click", () => seleccionarFecha(clave));
    grid.appendChild(cell);
  }
}

function renderizarListaMes() {
  const wrap = el("cal-lista-mes");
  wrap.replaceChildren();
  const diasEnMes = new Date(vistaAnio, vistaMes + 1, 0).getDate();
  let encontrados = 0;

  for (let d = 1; d <= diasEnMes; d++) {
    const clave = `${vistaAnio}-${String(vistaMes + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const res = evaluarDia(clave);
    const pills = filtrarEventosCal(res);
    if (pills.length === 0) continue;
    encontrados++;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "agenda-day-card";
    if (clave === fechaSeleccionada) card.classList.add("seleccionado");

    const head = document.createElement("div");
    head.className = "agenda-day-head";
    const strong = document.createElement("strong");
    strong.textContent = formatearFechaLarga(clave);
    const stat = document.createElement("span");
    stat.className = "count-pill";
    stat.textContent = `${res.iniciosCount} inicio · ${res.limitesCount} lím · ${res.hechas} fin`;
    head.append(strong, stat);

    const list = document.createElement("div");
    list.className = "agenda-preview-list";
    for (const p of pills.slice(0, 8)) {
      const span = document.createElement("span");
      span.className = `cal-pill ${p.cls}`;
      span.textContent = p.texto;
      span.title = p.titulo;
      list.appendChild(span);
    }

    card.append(head, list);
    card.addEventListener("click", () => seleccionarFecha(clave));
    wrap.appendChild(card);
  }

  if (encontrados === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No hay eventos que coincidan con este filtro en este mes.";
    wrap.appendChild(empty);
  }
}

function renderizarInspector() {
  const res = evaluarDia(fechaSeleccionada);
  el("insp-fecha-titulo").textContent = formatearFechaLarga(fechaSeleccionada);
  el("insp-fecha-sub").textContent = `${res.pct}% completado · ${res.hechas} terminadas · ${res.pendientes} pendientes · ${res.limitesCount} límites`;

  el("insp-count-hechas").textContent = String(res.hechas);
  const hechasEl = el("insp-lista-hechas");
  hechasEl.replaceChildren();
  if (res.hechasLista.length === 0) {
    const e = document.createElement("li");
    e.className = "empty-state";
    e.textContent = "No se terminaron tareas este día.";
    hechasEl.appendChild(e);
  } else {
    for (const item of res.hechasLista) {
      hechasEl.appendChild(crearElementoTarea(item, fechaSeleccionada));
    }
  }

  el("insp-count-pend").textContent = String(res.pendientes);
  const pendEl = el("insp-lista-pend");
  pendEl.replaceChildren();
  if (res.pendLista.length === 0) {
    const e = document.createElement("li");
    e.className = "empty-state";
    e.textContent = "Sin tareas pendientes en este día.";
    pendEl.appendChild(e);
  } else {
    for (const item of res.pendLista) {
      pendEl.appendChild(crearElementoTarea(item, fechaSeleccionada));
    }
  }

  el("insp-count-ciclo").textContent = String(res.ciclo.length);
  const cicloEl = el("insp-lista-ciclo");
  cicloEl.replaceChildren();
  if (res.ciclo.length === 0) {
    const e = document.createElement("li");
    e.className = "empty-state";
    e.textContent = "No hay tareas iniciadas/cerradas en otra fecha ligadas a este día.";
    cicloEl.appendChild(e);
  } else {
    for (const item of res.ciclo) {
      cicloEl.appendChild(crearElementoCiclo(item));
    }
  }

  const notaInput = el("insp-nota-texto");
  if (document.activeElement !== notaInput) {
    notaInput.value = res.notaObj ? res.notaObj.texto : "";
  }
  renderizarNotaMeta(el("insp-nota-meta"), el("insp-nota-estado"), res.notaObj);

  el("insp-count-elab").textContent = String(res.elabHoy.length);
  const elabEl = el("insp-lista-elab");
  elabEl.replaceChildren();
  if (res.elabHoy.length === 0) {
    const e = document.createElement("li");
    e.className = "empty-state";
    e.textContent = "Todavía no hay avances elaborados vinculados a esta fecha.";
    elabEl.appendChild(e);
  } else {
    for (const wrap of res.elabHoy) {
      elabEl.appendChild(crearElementoElaborado(wrap, fechaSeleccionada));
    }
  }
}

function renderizarHistorial() {
  const q = el("hist-buscar").value.trim().toLowerCase();
  const fechasSet = new Set([hoyClave]);

  for (const t of datos.tareas) {
    fechasSet.add(t.fechaInicio);
    if (t.fechaFin) fechasSet.add(t.fechaFin);
    if (t.completadaEn) fechasSet.add(t.completadaEn);
  }
  for (const k of Object.keys(datos.hechasDiarias)) fechasSet.add(k);
  for (const k of Object.keys(datos.notas)) fechasSet.add(k);
  for (const e of datos.elaborados) {
    fechasSet.add(e.fechaInicio);
    if (e.fechaLimite) fechasSet.add(e.fechaLimite);
    if (e.terminadaEn) fechasSet.add(e.terminadaEn);
  }

  const fechas = Array.from(fechasSet).sort((a, b) => b.localeCompare(a));
  const cont = el("hist-lista");
  cont.replaceChildren();

  let totalHechas = 0;
  let totalPend = 0;
  let totalNotas = 0;
  let totalElab = 0;
  let gruposVisibles = 0;

  for (const clave of fechas) {
    const res = evaluarDia(clave);
    const entradas = [];

    if (histFiltro === "todo" || histFiltro === "hechas") {
      for (const item of res.hechasLista) {
        const txt = `${item.tarea.texto} ${item.tarea.categoria}`;
        if (!q || txt.toLowerCase().includes(q)) {
          entradas.push({
            cls: "hecha-otro",
            badge: "Terminada",
            titulo: item.tarea.texto,
            sub: item.tarea.tipo === "diaria"
              ? `${item.tarea.hora} · ${item.tarea.categoria} · Diaria`
              : `${item.tarea.categoria} · ${describirCiclo(item.tarea.fechaInicio, item.tarea.tipo === "rango" ? item.tarea.fechaFin : null, item.tarea.completadaEn)}`
          });
          totalHechas++;
        }
      }
    }

    if (histFiltro === "todo" || histFiltro === "pendientes") {
      for (const item of res.pendLista) {
        const txt = `${item.tarea.texto} ${item.tarea.categoria}`;
        if (!q || txt.toLowerCase().includes(q)) {
          entradas.push({
            cls: item.vencida ? "limite" : "rango",
            badge: item.vencida ? "Vencida" : "Pendiente",
            titulo: item.tarea.texto,
            sub: `${item.tarea.categoria} · ${describirCiclo(item.tarea.fechaInicio, item.tarea.tipo === "rango" ? item.tarea.fechaFin : null, null)}`
          });
          totalPend++;
        }
      }
    }

    if ((histFiltro === "todo" || histFiltro === "notas") && res.notaObj) {
      if (!q || res.notaObj.texto.toLowerCase().includes(q)) {
        entradas.push({
          cls: "diaria",
          badge: "Nota",
          titulo: res.notaObj.texto,
          sub: `Iniciada ${formatearCorta(res.notaObj.creadaEn)} · Editada ${formatearCorta(res.notaObj.actualizadaEn)}`
        });
        totalNotas++;
      }
    }

    if (histFiltro === "todo" || histFiltro === "elaborado") {
      for (const w of res.elabHoy) {
        const e = w.entry;
        if (!w.esInicio && !w.esLimite && !w.esFin) continue;
        const txt = `${e.titulo} ${e.detalle} ${e.categoria}`;
        if (!q || txt.toLowerCase().includes(q)) {
          const etiqueta = w.esFin ? "Elab. fin" : w.esLimite ? "Elab. límite" : "Elab. inicio";
          entradas.push({
            cls: w.esFin ? "hecha-otro" : w.esLimite ? "limite" : "elab",
            badge: etiqueta,
            titulo: e.titulo,
            sub: `${e.categoria} · ${describirCiclo(e.fechaInicio, e.fechaLimite, e.terminadaEn)}${e.detalle ? ` — ${e.detalle}` : ""}`
          });
          totalElab++;
        }
      }
    }

    if (entradas.length === 0) continue;
    gruposVisibles++;

    const group = document.createElement("article");
    group.className = "tl-group";

    const head = document.createElement("div");
    head.className = "tl-head";
    const hTitle = document.createElement("strong");
    hTitle.textContent = formatearFechaLarga(clave);
    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "btn-ghost btn-sm";
    goBtn.textContent = "Ver en calendario";
    goBtn.addEventListener("click", () => {
      seleccionarFecha(clave);
      cambiarVista("calendario");
    });
    head.append(hTitle, goBtn);

    const list = document.createElement("div");
    list.className = "tl-entries";
    for (const ent of entradas) {
      const row = document.createElement("div");
      row.className = "tl-entry";
      const tag = document.createElement("span");
      tag.className = `tag ${ent.cls}`;
      tag.textContent = ent.badge;
      const box = document.createElement("div");
      const p = document.createElement("p");
      p.textContent = ent.titulo;
      const sub = document.createElement("span");
      sub.className = "tl-sub";
      sub.textContent = ent.sub;
      box.append(p, sub);
      row.append(tag, box);
      list.appendChild(row);
    }

    group.append(head, list);
    cont.appendChild(group);
  }

  const statsEl = el("hist-stats");
  statsEl.replaceChildren();
  const pairs = [
    ["días con actividad", gruposVisibles],
    ["terminadas", totalHechas],
    ["pendientes", totalPend],
    ["notas", totalNotas],
    ["elaborados", totalElab]
  ];
  for (const [label, n] of pairs) {
    const s = document.createElement("span");
    const st = document.createElement("strong");
    st.textContent = String(n);
    s.append(st, ` ${label}`);
    statsEl.appendChild(s);
  }

  if (gruposVisibles === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = q
      ? `No se encontraron resultados para "${el("hist-buscar").value.trim()}".`
      : "Todavía no hay registros. Agregá actividades con fecha límite, notas o avances.";
    cont.appendChild(empty);
  }
}

function renderizarAjustes() {
  const perfil = datos.perfil;
  const inputNombre = el("perfil-nombre");
  if (document.activeElement !== inputNombre) {
    inputNombre.value = perfil.nombre;
  }
  el("perfil-preview-titulo").textContent = formatearTituloAgenda(perfil.nombre);
  el("tema-custom-input").value = perfil.colorCustom;

  const temasGrid = el("temas-grid");
  temasGrid.replaceChildren();

  for (const tema of TEMAS) {
    const activo = perfil.temaId === tema.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tema-btn${activo ? " activo" : ""}`;
    btn.style.setProperty("--swatch-top", tema.top);
    btn.style.setProperty("--swatch-bl", tema.bl);
    btn.style.setProperty("--swatch-br", tema.br);
    btn.title = tema.nombre;
    btn.setAttribute("aria-label", tema.nombre);
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(activo));

    const swatch = document.createElement("span");
    swatch.className = "tema-swatch";
    const s1 = document.createElement("span");
    s1.className = "sw-top";
    const s2 = document.createElement("span");
    s2.className = "sw-bl";
    const s3 = document.createElement("span");
    s3.className = "sw-br";
    swatch.append(s1, s2, s3);
    btn.appendChild(swatch);

    if (activo) {
      const ck = document.createElement("span");
      ck.className = "tema-check";
      ck.innerHTML = SVG_CHECK;
      btn.appendChild(ck);
    }

    btn.addEventListener("click", () => {
      datos.perfil.temaId = tema.id;
      guardarDatos();
      aplicarTemaYPerfil();
      renderizarAjustes();
      mostrarToast(`Tema aplicado: ${tema.nombre}.`);
    });
    temasGrid.appendChild(btn);
  }

  const customActivo = perfil.temaId === "custom";
  const customBtn = document.createElement("button");
  customBtn.type = "button";
  customBtn.className = `tema-btn tema-btn-custom${customActivo ? " activo" : ""}`;
  customBtn.title = "Color personalizado";
  customBtn.setAttribute("aria-label", "Elegir color personalizado");
  customBtn.setAttribute("role", "radio");
  customBtn.setAttribute("aria-checked", String(customActivo));
  const tile = document.createElement("span");
  tile.className = "tema-custom-tile";
  tile.innerHTML = SVG_DROPPER;
  if (customActivo) {
    const t = derivarTemaCustom(perfil.colorCustom);
    tile.style.background = t.top;
    tile.style.borderColor = t.bl;
  }
  customBtn.appendChild(tile);
  if (customActivo) {
    const ck = document.createElement("span");
    ck.className = "tema-check";
    ck.innerHTML = SVG_CHECK;
    customBtn.appendChild(ck);
  }
  customBtn.addEventListener("click", () => el("tema-custom-input").click());
  temasGrid.appendChild(customBtn);

  const avGrid = el("avatares-grid");
  avGrid.replaceChildren();

  avGrid.appendChild(crearBotonAvatar("default", "Sin avatar personalizado", true, () => {
    datos.perfil.avatarId = "default";
    guardarDatos();
    aplicarTemaYPerfil();
    renderizarAjustes();
  }, (inner) => {
    inner.innerHTML = SVG_USER;
  }));

  avGrid.appendChild(crearBotonAvatar("upload", "Subir imagen propia", true, () => {
    el("avatar-upload-input").click();
  }, (inner) => {
    if (perfil.avatarCustom && perfil.avatarId === "upload") {
      const img = document.createElement("img");
      img.src = perfil.avatarCustom;
      img.alt = "";
      inner.appendChild(img);
    } else {
      inner.innerHTML = SVG_UPLOAD;
    }
  }));

  for (const av of AVATARES) {
    avGrid.appendChild(crearBotonAvatar(av.id, av.label, false, () => {
      datos.perfil.avatarId = av.id;
      guardarDatos();
      aplicarTemaYPerfil();
      renderizarAjustes();
    }, (inner) => {
      inner.style.background = av.bg;
      inner.textContent = av.emoji;
    }));
  }
}

function crearBotonAvatar(id, label, esEspecial, alHacerClic, rellenar) {
  const activo = datos.perfil.avatarId === id;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `avatar-option${esEspecial ? " special" : ""}${activo ? " activo" : ""}`;
  btn.title = label;
  btn.setAttribute("aria-label", label);
  btn.setAttribute("role", "radio");
  btn.setAttribute("aria-checked", String(activo));

  const inner = document.createElement("span");
  inner.className = "avatar-inner";
  rellenar(inner);
  btn.appendChild(inner);

  if (activo) {
    const ck = document.createElement("span");
    ck.className = "avatar-check";
    ck.innerHTML = SVG_CHECK;
    btn.appendChild(ck);
  }

  btn.addEventListener("click", alHacerClic);
  return btn;
}

function renderizarTodo() {
  aplicarTemaYPerfil();
  renderizarSidebar();
  if (vistaActiva === "hoy") renderizarHoy();
  else if (vistaActiva === "calendario") renderizarCalendario();
  else if (vistaActiva === "historial") renderizarHistorial();
  else renderizarAjustes();
}

function actualizarCamposRango(prefijo) {
  const tipo = el(`${prefijo}-tipo`).value;
  const label = el(`${prefijo}-label-inicio`);
  const grupoFin = el(`${prefijo}-grupo-fin`);
  const inicio = el(`${prefijo}-inicio`);
  const fin = el(`${prefijo}-fin`);
  const grupoComp = el(`${prefijo}-grupo-completada`);

  if (tipo === "rango") {
    label.textContent = "Fecha inicio";
    grupoFin.hidden = false;
    fin.required = true;
    if (!fin.value || fin.value < inicio.value) fin.value = sumarDias(inicio.value || fechaSeleccionada, 2);
  } else if (tipo === "diaria") {
    label.textContent = "Repetir desde";
    grupoFin.hidden = true;
    fin.required = false;
  } else {
    label.textContent = "Fecha";
    grupoFin.hidden = true;
    fin.required = false;
  }

  if (grupoComp) grupoComp.hidden = tipo === "diaria";
}

function guardarNotaPara(clave, texto, conToast) {
  const limpio = texto.trim();
  if (limpio) {
    const existente = obtenerNotaObj(clave);
    datos.notas[clave] = {
      texto: limpio.slice(0, 2000),
      creadaEn: existente ? existente.creadaEn : clave,
      actualizadaEn: hoyClave
    };
  } else {
    delete datos.notas[clave];
  }
  guardarDatos();
  renderizarTodo();
  if (conToast) mostrarToast("Nota guardada.");
}

function agregarElaborado(titulo, categoria, fechaInicio, fechaLimite, detalle) {
  if (fechaLimite && fechaLimite < fechaInicio) {
    mostrarToast("La fecha límite no puede ser anterior al inicio.");
    return false;
  }
  datos.elaborados.push({
    id: crearId(),
    fechaInicio,
    fechaLimite: fechaLimite || null,
    terminadaEn: null,
    hora: horaActual(),
    titulo: titulo.trim().slice(0, 90),
    categoria: CATEGORIAS_ELAB.includes(categoria) ? categoria : "Proyecto",
    detalle: detalle.trim().slice(0, 400)
  });
  guardarDatos();
  renderizarTodo();
  mostrarToast("Avance registrado con seguimiento.");
  return true;
}

function abrirModalTarea(tarea, clavePorDefecto) {
  if (tarea) {
    el("modal-titulo").textContent = "Editar actividad y fechas";
    el("m-id").value = tarea.id;
    el("m-hora").value = tarea.hora;
    el("m-texto").value = tarea.texto;
    el("m-tipo").value = tarea.tipo;
    el("m-categoria").value = tarea.categoria;
    el("m-inicio").value = tarea.fechaInicio;
    el("m-fin").value = tarea.fechaFin || tarea.fechaInicio;
    el("m-completada").value = tarea.completadaEn || "";
    el("modal-btn-eliminar").hidden = false;
  } else {
    el("modal-titulo").textContent = `Nueva actividad (${formatearCorta(clavePorDefecto)})`;
    el("m-id").value = "";
    el("m-hora").value = "08:00";
    el("m-texto").value = "";
    el("m-tipo").value = "rango";
    el("m-categoria").value = "General";
    el("m-inicio").value = clavePorDefecto;
    el("m-fin").value = sumarDias(clavePorDefecto, 2);
    el("m-completada").value = "";
    el("modal-btn-eliminar").hidden = true;
  }
  actualizarCamposRango("m");
  el("modal-tarea").hidden = false;
  el("m-texto").focus();
}

function abrirModalElab(entry) {
  el("me-id").value = entry.id;
  el("me-titulo").value = entry.titulo;
  el("me-categoria").value = entry.categoria;
  el("me-inicio").value = entry.fechaInicio;
  el("me-limite").value = entry.fechaLimite || "";
  el("me-terminada").value = entry.terminadaEn || "";
  el("me-detalle").value = entry.detalle || "";
  el("modal-elab").hidden = false;
  el("me-titulo").focus();
}

function exportarCopia() {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mi-agenda-${hoyClave}.json`;
  a.click();
  URL.revokeObjectURL(url);
  mostrarToast("Copia de seguridad descargada.");
}

function activarEfecto3D() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let activoEl = null;

  document.addEventListener("pointermove", (e) => {
    const target = e.target.closest("[data-tilt]");
    if (activoEl && activoEl !== target) {
      activoEl.style.setProperty("--rx", "0deg");
      activoEl.style.setProperty("--ry", "0deg");
      activoEl = null;
    }
    if (!target) return;
    activoEl = target;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const modo = target.dataset.tilt;
   const maxDeg = modo === "window" ? 12 : modo === "kpi" ? 5 : modo === "cell" ? 5 : 6;
    const rx = ((0.5 - py) * 2 * maxDeg).toFixed(2);
    const ry = ((px - 0.5) * 2 * maxDeg).toFixed(2);
    target.style.setProperty("--rx", `${rx}deg`);
    target.style.setProperty("--ry", `${ry}deg`);
    target.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    target.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    if (activoEl) {
      activoEl.style.setProperty("--rx", "0deg");
      activoEl.style.setProperty("--ry", "0deg");
      activoEl = null;
    }
  });
}

for (const btn of document.querySelectorAll("[data-vista]")) {
  btn.addEventListener("click", () => cambiarVista(btn.dataset.vista));
}

el("ajustes-btn-volver").addEventListener("click", () => cambiarVista(vistaAnterior));

el("perfil-nombre").addEventListener("input", () => {
  datos.perfil.nombre = el("perfil-nombre").value.slice(0, 40);
  guardarDatos();
  aplicarTemaYPerfil();
});

el("perfil-btn-reset-nombre").addEventListener("click", () => {
  datos.perfil.nombre = "";
  el("perfil-nombre").value = "";
  guardarDatos();
  aplicarTemaYPerfil();
  mostrarToast("Título restablecido a Mi Agenda.");
});

el("ajustes-btn-reset-tema").addEventListener("click", () => {
  datos.perfil.temaId = "verde-bosque";
  guardarDatos();
  aplicarTemaYPerfil();
  renderizarAjustes();
  mostrarToast("Tema restablecido a Verde bosque.");
});

el("tema-custom-input").addEventListener("input", () => {
  datos.perfil.colorCustom = el("tema-custom-input").value;
  datos.perfil.temaId = "custom";
  guardarDatos();
  aplicarTemaYPerfil();
});

el("tema-custom-input").addEventListener("change", () => {
  datos.perfil.colorCustom = el("tema-custom-input").value;
  datos.perfil.temaId = "custom";
  guardarDatos();
  aplicarTemaYPerfil();
  renderizarAjustes();
  mostrarToast("Color personalizado aplicado.");
});

el("avatar-upload-input").addEventListener("change", () => {
  const file = el("avatar-upload-input").files && el("avatar-upload-input").files[0];
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    mostrarToast("Elegí un archivo de imagen válido.");
    el("avatar-upload-input").value = "";
    return;
  }
  const lector = new FileReader();
  lector.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      datos.perfil.avatarCustom = canvas.toDataURL("image/jpeg", 0.86);
      datos.perfil.avatarId = "upload";
      guardarDatos();
      aplicarTemaYPerfil();
      renderizarAjustes();
      mostrarToast("Avatar personalizado cargado.");
    };
    img.onerror = () => mostrarToast("No se pudo leer esa imagen.");
    img.src = String(lector.result || "");
    el("avatar-upload-input").value = "";
  };
  lector.readAsDataURL(file);
});

el("btn-ir-calendario").addEventListener("click", () => cambiarVista("calendario"));
el("hoy-btn-volver").addEventListener("click", () => seleccionarFecha(hoyClave));

el("t-tipo").addEventListener("change", () => actualizarCamposRango("t"));
el("t-inicio").addEventListener("change", () => {
  if (el("t-tipo").value === "rango" && el("t-fin").value < el("t-inicio").value) {
    el("t-fin").value = el("t-inicio").value;
  }
});

el("form-tarea").addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = el("t-texto").value.trim();
  const hora = el("t-hora").value || "08:00";
  const tipo = el("t-tipo").value;
  const categoria = el("t-categoria").value;
  const fechaInicio = el("t-inicio").value || fechaSeleccionada;
  const fechaFin = tipo === "rango" ? (el("t-fin").value || fechaInicio) : null;

  if (!texto) {
    el("t-texto").focus();
    return;
  }
  if (tipo === "rango" && fechaFin < fechaInicio) {
    mostrarToast("La fecha límite no puede ser anterior al inicio.");
    el("t-fin").focus();
    return;
  }

  datos.tareas.push({ id: crearId(), hora, texto, tipo, categoria, fechaInicio, fechaFin, completadaEn: null });
  guardarDatos();
  el("t-texto").value = "";
  el("t-texto").focus();
  seleccionarFecha(fechaInicio);
  mostrarToast(tipo === "rango" ? `Agregada (${formatearCorta(fechaInicio)} → ${formatearCorta(fechaFin)}).` : "Actividad agregada.");
});

el("hoy-filtros").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filtro]");
  if (!btn) return;
  hoyFiltro = btn.dataset.filtro;
  for (const b of el("hoy-filtros").querySelectorAll(".seg-btn")) b.classList.toggle("activo", b === btn);
  renderizarHoy();
});

el("hoy-nota-texto").addEventListener("input", () => {
  el("hoy-nota-estado").textContent = "Guardando...";
  clearTimeout(timerNotaHoy);
  timerNotaHoy = setTimeout(() => guardarNotaPara(fechaSeleccionada, el("hoy-nota-texto").value, false), 500);
});

el("hoy-btn-guardar-nota").addEventListener("click", () => {
  clearTimeout(timerNotaHoy);
  guardarNotaPara(fechaSeleccionada, el("hoy-nota-texto").value, true);
});

el("form-elab-hoy").addEventListener("submit", (e) => {
  e.preventDefault();
  const titulo = el("eh-titulo").value.trim();
  if (!titulo) return;
  const ok = agregarElaborado(titulo, el("eh-categoria").value, el("eh-inicio").value || fechaSeleccionada, el("eh-limite").value, el("eh-detalle").value);
  if (ok) {
    el("eh-titulo").value = "";
    el("eh-limite").value = "";
    el("eh-detalle").value = "";
    el("eh-titulo").focus();
  }
});

el("cal-mes-ant").addEventListener("click", () => {
  vistaMes -= 1;
  if (vistaMes < 0) {
    vistaMes = 11;
    vistaAnio -= 1;
  }
  renderizarCalendario();
});

el("cal-mes-sig").addEventListener("click", () => {
  vistaMes += 1;
  if (vistaMes > 11) {
    vistaMes = 0;
    vistaAnio += 1;
  }
  renderizarCalendario();
});

el("cal-btn-hoy").addEventListener("click", () => seleccionarFecha(hoyClave));

el("cal-input-mes").addEventListener("change", () => {
  const val = el("cal-input-mes").value;
  if (!/^\d{4}-\d{2}$/.test(val)) return;
  const [y, m] = val.split("-").map(Number);
  vistaAnio = y;
  vistaMes = m - 1;
  renderizarCalendario();
});

el("cal-modo-mes").addEventListener("click", () => {
  calModo = "mes";
  renderizarCalendario();
});

el("cal-modo-lista").addEventListener("click", () => {
  calModo = "lista";
  renderizarCalendario();
});

el("cal-filtros").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-cal-filtro]");
  if (!btn) return;
  calFiltro = btn.dataset.calFiltro;
  for (const b of el("cal-filtros").querySelectorAll(".chip")) b.classList.toggle("activo", b === btn);
  renderizarCalendario();
});

el("insp-btn-abrir-hoy").addEventListener("click", () => cambiarVista("hoy"));
el("insp-btn-nueva-tarea").addEventListener("click", () => abrirModalTarea(null, fechaSeleccionada));

el("insp-nota-texto").addEventListener("input", () => {
  el("insp-nota-estado").textContent = "Guardando...";
  clearTimeout(timerNotaInsp);
  timerNotaInsp = setTimeout(() => guardarNotaPara(fechaSeleccionada, el("insp-nota-texto").value, false), 500);
});

el("insp-btn-guardar-nota").addEventListener("click", () => {
  clearTimeout(timerNotaInsp);
  guardarNotaPara(fechaSeleccionada, el("insp-nota-texto").value, true);
});

el("form-elab-insp").addEventListener("submit", (e) => {
  e.preventDefault();
  const titulo = el("ei-titulo").value.trim();
  if (!titulo) return;
  const ok = agregarElaborado(titulo, el("ei-categoria").value, el("ei-inicio").value || fechaSeleccionada, el("ei-limite").value, el("ei-detalle").value);
  if (ok) {
    el("ei-titulo").value = "";
    el("ei-limite").value = "";
    el("ei-detalle").value = "";
  }
});

el("hist-buscar").addEventListener("input", () => renderizarHistorial());
el("hist-filtros").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-hist-filtro]");
  if (!btn) return;
  histFiltro = btn.dataset.histFiltro;
  for (const b of el("hist-filtros").querySelectorAll(".chip")) b.classList.toggle("activo", b === btn);
  renderizarHistorial();
});

el("m-tipo").addEventListener("change", () => actualizarCamposRango("m"));
el("modal-cerrar").addEventListener("click", () => { el("modal-tarea").hidden = true; });
el("modal-btn-cancelar").addEventListener("click", () => { el("modal-tarea").hidden = true; });
el("modal-tarea").addEventListener("click", (e) => {
  if (e.target === el("modal-tarea")) el("modal-tarea").hidden = true;
});

el("modal-btn-eliminar").addEventListener("click", () => {
  const id = el("m-id").value;
  if (id) eliminarTarea(id);
  el("modal-tarea").hidden = true;
});

el("form-modal-tarea").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = el("m-id").value;
  const texto = el("m-texto").value.trim();
  const hora = el("m-hora").value || "08:00";
  const tipo = el("m-tipo").value;
  const categoria = el("m-categoria").value;
  const fechaInicio = el("m-inicio").value || fechaSeleccionada;
  const fechaFin = tipo === "rango" ? (el("m-fin").value || fechaInicio) : null;
  const completadaEn = tipo !== "diaria" && REGEX_FECHA.test(el("m-completada").value)
    ? el("m-completada").value
    : null;

  if (!texto) return;
  if (tipo === "rango" && fechaFin < fechaInicio) {
    mostrarToast("La fecha límite no puede ser anterior al inicio.");
    return;
  }

  if (id) {
    const existente = datos.tareas.find((t) => t.id === id);
    if (existente) {
      existente.hora = hora;
      existente.texto = texto;
      existente.tipo = tipo;
      existente.categoria = categoria;
      existente.fechaInicio = fechaInicio;
      existente.fechaFin = fechaFin;
      existente.completadaEn = completadaEn;
    }
    mostrarToast("Actividad actualizada.");
  } else {
    datos.tareas.push({ id: crearId(), hora, texto, tipo, categoria, fechaInicio, fechaFin, completadaEn });
    fechaSeleccionada = fechaInicio;
    mostrarToast("Actividad creada.");
  }

  guardarDatos();
  el("modal-tarea").hidden = true;
  renderizarTodo();
});

el("modal-elab-cerrar").addEventListener("click", () => { el("modal-elab").hidden = true; });
el("modal-elab-btn-cancelar").addEventListener("click", () => { el("modal-elab").hidden = true; });
el("modal-elab").addEventListener("click", (e) => {
  if (e.target === el("modal-elab")) el("modal-elab").hidden = true;
});

el("modal-elab-btn-eliminar").addEventListener("click", () => {
  const id = el("me-id").value;
  if (id) eliminarElaborado(id);
  el("modal-elab").hidden = true;
});

el("form-modal-elab").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = el("me-id").value;
  const titulo = el("me-titulo").value.trim();
  const categoria = el("me-categoria").value;
  const fechaInicio = el("me-inicio").value || fechaSeleccionada;
  const fechaLimite = REGEX_FECHA.test(el("me-limite").value) ? el("me-limite").value : null;
  const terminadaEn = REGEX_FECHA.test(el("me-terminada").value) ? el("me-terminada").value : null;
  const detalle = el("me-detalle").value.trim();

  if (!titulo) return;
  if (fechaLimite && fechaLimite < fechaInicio) {
    mostrarToast("La fecha límite no puede ser anterior al inicio.");
    return;
  }

  const existente = datos.elaborados.find((x) => x.id === id);
  if (existente) {
    existente.titulo = titulo;
    existente.categoria = categoria;
    existente.fechaInicio = fechaInicio;
    existente.fechaLimite = fechaLimite;
    existente.terminadaEn = terminadaEn;
    existente.detalle = detalle;
    guardarDatos();
    renderizarTodo();
    mostrarToast("Avance actualizado.");
  }
  el("modal-elab").hidden = true;
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    el("modal-tarea").hidden = true;
    el("modal-elab").hidden = true;
  }
});

el("side-btn-exportar").addEventListener("click", exportarCopia);
el("hist-btn-exportar").addEventListener("click", exportarCopia);
el("side-btn-importar").addEventListener("click", () => el("input-importar").click());
el("hist-btn-importar").addEventListener("click", () => el("input-importar").click());

el("input-importar").addEventListener("change", () => {
  const file = el("input-importar").files && el("input-importar").files[0];
  if (!file) return;
  const lector = new FileReader();
  lector.onload = () => {
    try {
      const importado = JSON.parse(String(lector.result || "{}"));
      datos = normalizarDatos(importado);
      guardarDatos();
      renderizarTodo();
      mostrarToast("Copia de seguridad importada.");
    } catch {
      mostrarToast("El archivo no es una copia válida.");
    }
    el("input-importar").value = "";
  };
  lector.readAsText(file);
});

el("hist-btn-borrar").addEventListener("click", () => {
  const btn = el("hist-btn-borrar");
  if (!confirmarBorrar) {
    confirmarBorrar = true;
    btn.textContent = "Confirmar borrado";
    btn.classList.add("confirmando");
    clearTimeout(timerBorrar);
    timerBorrar = setTimeout(() => {
      confirmarBorrar = false;
      btn.textContent = "Borrar todo";
      btn.classList.remove("confirmando");
    }, 4000);
    return;
  }
  confirmarBorrar = false;
  clearTimeout(timerBorrar);
  btn.textContent = "Borrar todo";
  btn.classList.remove("confirmando");
  datos = { tareas: [], hechasDiarias: {}, notas: {}, elaborados: [], perfil: perfilPorDefecto() };
  guardarDatos();
  renderizarTodo();
  mostrarToast("Todos los datos fueron eliminados.");
});

setInterval(() => {
  const nuevo = claveFecha(new Date());
  if (nuevo !== hoyClave) {
    const estabaEnHoy = fechaSeleccionada === hoyClave;
    hoyClave = nuevo;
    if (estabaEnHoy) fechaSeleccionada = hoyClave;
    renderizarTodo();
  }
}, 60000);

el("t-inicio").value = fechaSeleccionada;
el("t-fin").value = sumarDias(fechaSeleccionada, 2);
el("eh-inicio").value = fechaSeleccionada;
el("ei-inicio").value = fechaSeleccionada;
actualizarCamposRango("t");
activarEfecto3D();
renderizarTodo();