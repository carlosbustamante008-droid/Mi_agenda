const AUTH_USERS_KEY = "mi_agenda_usuarios_v1";
const AUTH_SESSION_KEY = "mi_agenda_sesion_v1";
const AUTH_USER_PREFIX = "mi_agenda_v5__u__";
const LEGACY_KEYS = ["mi_agenda_v5", "mi_agenda_v4", "mi_agenda_v3", "mi_agenda_v2", "mi_agenda_v1", "mi_agenda"];

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];
const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const TEMAS = [
  {
    id: "verde",
    nombre: "Verde bosque",
    accent: "#b8ee3b",
    deep: "#29411b",
    soft: "rgba(184, 238, 59, 0.13)",
    border: "rgba(184, 238, 59, 0.38)",
    glow: "rgba(184, 238, 59, 0.22)",
    text: "#0f1707"
  },
  {
    id: "oceano",
    nombre: "Azul océano",
    accent: "#38bdf8",
    deep: "#12344b",
    soft: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.38)",
    glow: "rgba(56, 189, 248, 0.22)",
    text: "#06131c"
  },
  {
    id: "violeta",
    nombre: "Violeta",
    accent: "#a78bfa",
    deep: "#2c1f4d",
    soft: "rgba(167, 139, 250, 0.14)",
    border: "rgba(167, 139, 250, 0.4)",
    glow: "rgba(167, 139, 250, 0.24)",
    text: "#120c24"
  },
  {
    id: "ambar",
    nombre: "Ámbar",
    accent: "#fbbf24",
    deep: "#42300f",
    soft: "rgba(251, 191, 36, 0.14)",
    border: "rgba(251, 191, 36, 0.4)",
    glow: "rgba(251, 191, 36, 0.22)",
    text: "#1a1102"
  },
  {
    id: "carmesi",
    nombre: "Carmesí",
    accent: "#fb7185",
    deep: "#471923",
    soft: "rgba(251, 113, 133, 0.14)",
    border: "rgba(251, 113, 133, 0.4)",
    glow: "rgba(251, 113, 133, 0.22)",
    text: "#1c050a"
  }
];

const AVATARES = [
  { id: "rayo", emoji: "⚡", bg: "linear-gradient(135deg, #29411b, #111b0d)" },
  { id: "cohete", emoji: "🚀", bg: "linear-gradient(135deg, #12344b, #0c1722)" },
  { id: "codigo", emoji: "💻", bg: "linear-gradient(135deg, #2c1f4d, #130f22)" },
  { id: "futbol", emoji: "⚽", bg: "linear-gradient(135deg, #1f3b26, #0d1610)" },
  { id: "auto", emoji: "🏎️", bg: "linear-gradient(135deg, #471923, #190a0e)" },
  { id: "meta", emoji: "🎯", bg: "linear-gradient(135deg, #42300f, #1a1205)" }
];

function el(id) {
  return document.getElementById(id);
}

function crearId(prefijo) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefijo}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefijo}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function claveFecha(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseFecha(clave) {
  const partes = String(clave || "").split("-").map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return new Date();
  return new Date(partes[0], partes[1] - 1, partes[2], 12, 0, 0);
}

function sumarDias(clave, dias) {
  const d = parseFecha(clave);
  d.setDate(d.getDate() + dias);
  return claveFecha(d);
}

function formatearFechaLarga(clave) {
  const d = parseFecha(clave);
  return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`;
}

function formatearFechaCorta(clave) {
  if (!clave) return "";
  const d = parseFecha(clave);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function contarPalabras(texto) {
  const limpio = String(texto || "").trim();
  if (!limpio) return 0;
  return limpio.split(/\s+/).length;
}

function perfilPorDefecto() {
  return { nombre: "", temaId: "verde", avatarId: "inicial", avatarCustom: "" };
}

function crearDatosVacios() {
  return { tareas: [], hechasDiarias: {}, notas: {}, elaborados: [], perfil: perfilPorDefecto() };
}

function normalizarDatos(raw) {
  const base = crearDatosVacios();
  if (!raw || typeof raw !== "object") return base;

  if (Array.isArray(raw.tareas)) {
    base.tareas = raw.tareas
      .filter((t) => t && typeof t.texto === "string" && t.texto.trim())
      .map((t) => {
        const inicio = /^\d{4}-\d{2}-\d{2}$/.test(t.inicio || "") ? t.inicio : hoyClave;
        const modo = t.modo === "solo" ? "solo" : "rango";
        let fin = /^\d{4}-\d{2}-\d{2}$/.test(t.fin || "") ? t.fin : inicio;
        if (modo === "solo" || fin < inicio) fin = inicio;
        return {
          id: typeof t.id === "string" ? t.id : crearId("t"),
          texto: t.texto.trim().slice(0, 120),
          hora: typeof t.hora === "string" && /^\d{2}:\d{2}$/.test(t.hora) ? t.hora : "08:00",
          modo,
          categoria: typeof t.categoria === "string" && t.categoria ? t.categoria : "General",
          inicio,
          fin
        };
      });
  }

  if (raw.hechasDiarias && typeof raw.hechasDiarias === "object") {
    for (const [k, v] of Object.entries(raw.hechasDiarias)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === "object") {
        base.hechasDiarias[k] = { ...v };
      }
    }
  }

  if (raw.notas && typeof raw.notas === "object") {
    for (const [k, v] of Object.entries(raw.notas)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === "string" && v.trim()) {
        base.notas[k] = v;
      }
    }
  }

  if (Array.isArray(raw.elaborados)) {
    base.elaborados = raw.elaborados
      .filter((x) => x && typeof x.texto === "string" && x.texto.trim())
      .map((x) => {
        const inicio = /^\d{4}-\d{2}-\d{2}$/.test(x.inicio || "") ? x.inicio : hoyClave;
        let fin = /^\d{4}-\d{2}-\d{2}$/.test(x.fin || "") ? x.fin : "";
        if (fin && fin < inicio) fin = inicio;
        return {
          id: typeof x.id === "string" ? x.id : crearId("e"),
          texto: x.texto.trim().slice(0, 120),
          tipo: typeof x.tipo === "string" && x.tipo ? x.tipo : "Proyecto",
          inicio,
          fin,
          detalle: typeof x.detalle === "string" ? x.detalle : "",
          completado: Boolean(x.completado)
        };
      });
  }

  if (raw.perfil && typeof raw.perfil === "object") {
    base.perfil.nombre = typeof raw.perfil.nombre === "string" ? raw.perfil.nombre.slice(0, 40) : "";
    base.perfil.temaId = TEMAS.some((t) => t.id === raw.perfil.temaId) ? raw.perfil.temaId : "verde";
    base.perfil.avatarCustom = typeof raw.perfil.avatarCustom === "string" ? raw.perfil.avatarCustom : "";
    base.perfil.avatarId = typeof raw.perfil.avatarId === "string" ? raw.perfil.avatarId : "inicial";
  }

  return base;
}

let hoyClave = claveFecha(new Date());
let fechaSeleccionada = hoyClave;
let calAnio = parseFecha(hoyClave).getFullYear();
let calMes = parseFecha(hoyClave).getMonth();
let inspFecha = hoyClave;
let vistaActiva = "hoy";
let filtroTareas = "todas";
let filtroHistorial = "todo";
let datos = crearDatosVacios();
let usuarioActivo = null;
let authModo = "ingresar";
let authEliminarPendiente = null;
let timerAuthEliminar = null;
let tareaEliminarPendiente = null;
let timerTareaEliminar = null;
let elabEliminarPendiente = null;
let timerElabEliminar = null;
let timerNotaHoy = null;
let timerNotaInsp = null;
let timerToast = null;
let perfilDraftTema = "verde";
let perfilDraftAvatarId = "inicial";
let perfilDraftAvatarCustom = "";

function normalizarClaveUsuario(nombre) {
  return String(nombre || "").trim().toLowerCase();
}

function claveDatosUsuario(claveNorm) {
  return `${AUTH_USER_PREFIX}${encodeURIComponent(claveNorm)}`;
}

function cargarUsuariosAuth() {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    return arr.filter((u) => u && typeof u.usuario === "string" && typeof u.claveNorm === "string" && typeof u.hash === "string");
  } catch {
    return [];
  }
}

function guardarUsuariosAuth(lista) {
  try {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(lista));
  } catch {
    mostrarToast("No se pudo guardar el usuario en este navegador.");
  }
}

function crearSalt() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

async function hashClave(clave, salt) {
  const texto = `${salt}:${clave}`;
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    const buf = new TextEncoder().encode(texto);
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h1 = 0xdeadbeef ^ texto.length;
  let h2 = 0x41c6ce57 ^ texto.length;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
}

function guardarSesion(claveNorm, recordar) {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    if (recordar) localStorage.setItem(AUTH_SESSION_KEY, claveNorm);
    else sessionStorage.setItem(AUTH_SESSION_KEY, claveNorm);
  } catch {
    return;
  }
}

function leerSesion() {
  try {
    return sessionStorage.getItem(AUTH_SESSION_KEY) || localStorage.getItem(AUTH_SESSION_KEY) || null;
  } catch {
    return null;
  }
}

function limpiarSesion() {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    return;
  }
}

function cargarDatosPrevios() {
  for (const key of LEGACY_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        return normalizarDatos(JSON.parse(raw));
      }
    } catch {
      continue;
    }
  }
  return crearDatosVacios();
}

function migrarDatosPreviosSiCorresponde(claveNorm, nombreVisible) {
  const destino = claveDatosUsuario(claveNorm);
  if (localStorage.getItem(destino)) return;
  const existente = cargarDatosPrevios();
  const tieneContenido = existente.tareas.length > 0 ||
    Object.keys(existente.notas).length > 0 ||
    existente.elaborados.length > 0;
  if (!tieneContenido) return;
  if (!existente.perfil.nombre && nombreVisible) {
    existente.perfil.nombre = nombreVisible.slice(0, 40);
  }
  try {
    localStorage.setItem(destino, JSON.stringify(existente));
  } catch {
    return;
  }
}

function cargarDatosUsuario(claveNorm, nombreVisible) {
  try {
    const raw = localStorage.getItem(claveDatosUsuario(claveNorm));
    if (raw) return normalizarDatos(JSON.parse(raw));
  } catch {
    return crearDatosVacios();
  }
  const nuevo = crearDatosVacios();
  if (nombreVisible) nuevo.perfil.nombre = nombreVisible.slice(0, 40);
  return nuevo;
}

function guardarDatos() {
  if (!usuarioActivo) return;
  try {
    localStorage.setItem(claveDatosUsuario(usuarioActivo.claveNorm), JSON.stringify(datos));
  } catch {
    mostrarToast("No se pudo guardar en este navegador (espacio lleno).");
  }
}

function mostrarToast(mensaje) {
  const node = el("toast");
  node.textContent = mensaje;
  node.hidden = false;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    node.hidden = true;
  }, 2600);
}

function mostrarMensajeAuth(texto, tipo) {
  const msg = el("auth-msg");
  if (!texto) {
    msg.textContent = "";
    msg.className = "auth-msg";
    msg.hidden = true;
    return;
  }
  msg.textContent = texto;
  msg.className = `auth-msg ${tipo || ""}`.trim();
  msg.hidden = false;
}

function obtenerPerfilVistaPrevia(claveNorm) {
  try {
    const raw = localStorage.getItem(claveDatosUsuario(claveNorm));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.perfil ? parsed.perfil : null;
  } catch {
    return null;
  }
}

function cambiarModoAuth(modo) {
  authModo = modo === "crear" ? "crear" : "ingresar";
  mostrarMensajeAuth("", "");
  el("auth-tab-ingresar").classList.toggle("activo", authModo === "ingresar");
  el("auth-tab-ingresar").setAttribute("aria-selected", String(authModo === "ingresar"));
  el("auth-tab-crear").classList.toggle("activo", authModo === "crear");
  el("auth-tab-crear").setAttribute("aria-selected", String(authModo === "crear"));
  el("form-auth-login").hidden = authModo !== "ingresar";
  el("form-auth-registro").hidden = authModo !== "crear";
  renderizarUsuariosAuth();
}

function renderizarUsuariosAuth() {
  const wrap = el("auth-users-wrap");
  const grid = el("auth-user-grid");
  const usuarios = cargarUsuariosAuth();
  grid.replaceChildren();

  if (usuarios.length === 0 || authModo !== "ingresar") {
    wrap.hidden = true;
    return;
  }

  wrap.hidden = false;
  const seleccionadoNorm = normalizarClaveUsuario(el("auth-login-user").value);

  for (const u of usuarios) {
    const item = document.createElement("div");
    item.className = "auth-user-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `auth-user-btn${seleccionadoNorm === u.claveNorm ? " activo" : ""}`;
    btn.dataset.tilt = "mini";

    const avBox = document.createElement("span");
    avBox.className = "auth-user-avatar";
    const perfilPrev = obtenerPerfilVistaPrevia(u.claveNorm);
    if (perfilPrev && perfilPrev.avatarId === "upload" && perfilPrev.avatarCustom) {
      const img = document.createElement("img");
      img.src = perfilPrev.avatarCustom;
      img.alt = "";
      avBox.appendChild(img);
    } else if (perfilPrev && AVATARES.some((a) => a.id === perfilPrev.avatarId)) {
      const av = AVATARES.find((a) => a.id === perfilPrev.avatarId);
      avBox.style.background = av.bg;
      avBox.textContent = av.emoji;
    } else {
      avBox.textContent = u.usuario.charAt(0).toUpperCase();
    }

    const name = document.createElement("span");
    name.className = "auth-user-name";
    name.textContent = u.usuario;

    btn.append(avBox, name);
    btn.addEventListener("click", () => {
      el("auth-login-user").value = u.usuario;
      el("auth-login-pass").value = "";
      mostrarMensajeAuth("", "");
      renderizarUsuariosAuth();
      el("auth-login-pass").focus();
    });

    const del = document.createElement("button");
    del.type = "button";
    del.className = `auth-user-del${authEliminarPendiente === u.claveNorm ? " confirmando" : ""}`;
    del.textContent = authEliminarPendiente === u.claveNorm ? "Borrar" : "×";
    del.setAttribute("aria-label", `Eliminar usuario ${u.usuario}`);
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      if (authEliminarPendiente !== u.claveNorm) {
        authEliminarPendiente = u.claveNorm;
        clearTimeout(timerAuthEliminar);
        timerAuthEliminar = setTimeout(() => {
          authEliminarPendiente = null;
          renderizarUsuariosAuth();
        }, 3500);
        renderizarUsuariosAuth();
        return;
      }
      clearTimeout(timerAuthEliminar);
      authEliminarPendiente = null;
      const restantes = cargarUsuariosAuth().filter((x) => x.claveNorm !== u.claveNorm);
      guardarUsuariosAuth(restantes);
      try {
        localStorage.removeItem(claveDatosUsuario(u.claveNorm));
      } catch {
        return;
      }
      if (normalizarClaveUsuario(el("auth-login-user").value) === u.claveNorm) {
        el("auth-login-user").value = "";
      }
      if (restantes.length === 0) cambiarModoAuth("crear");
      else renderizarUsuariosAuth();
      mostrarMensajeAuth(`Se eliminó la cuenta ${u.usuario}.`, "ok");
    });

    item.append(btn, del);
    grid.appendChild(item);
  }
}

function aplicarTemaYPerfil() {
  const tema = TEMAS.find((t) => t.id === datos.perfil.temaId) || TEMAS[0];
  const root = document.documentElement;
  root.style.setProperty("--accent", tema.accent);
  root.style.setProperty("--accent-deep", tema.deep);
  root.style.setProperty("--accent-soft", tema.soft);
  root.style.setProperty("--accent-border", tema.border);
  root.style.setProperty("--accent-glow", tema.glow);
  root.style.setProperty("--accent-text", tema.text);

  el("side-perfil-titulo").textContent = datos.perfil.nombre || "Personalizar perfil";
  el("side-perfil-tema").textContent = tema.nombre;

  const sideAv = el("side-avatar");
  sideAv.replaceChildren();
  if (datos.perfil.avatarId === "upload" && datos.perfil.avatarCustom) {
    const img = document.createElement("img");
    img.src = datos.perfil.avatarCustom;
    img.alt = "";
    sideAv.appendChild(img);
    sideAv.style.background = "transparent";
    sideAv.hidden = false;
  } else if (AVATARES.some((a) => a.id === datos.perfil.avatarId)) {
    const av = AVATARES.find((a) => a.id === datos.perfil.avatarId);
    sideAv.textContent = av.emoji;
    sideAv.style.background = av.bg;
    sideAv.hidden = false;
  } else if (datos.perfil.nombre) {
    sideAv.textContent = datos.perfil.nombre.charAt(0).toUpperCase();
    sideAv.style.background = "var(--accent-deep)";
    sideAv.hidden = false;
  } else {
    sideAv.hidden = true;
  }
}

function abrirSesion(usuarioObj) {
  usuarioActivo = usuarioObj;
  datos = cargarDatosUsuario(usuarioObj.claveNorm, usuarioObj.usuario);
  guardarDatos();

  fechaSeleccionada = hoyClave;
  inspFecha = hoyClave;
  const f = parseFecha(hoyClave);
  calAnio = f.getFullYear();
  calMes = f.getMonth();

  el("t-inicio").value = fechaSeleccionada;
  el("t-fin").value = sumarDias(fechaSeleccionada, 2);
  el("eh-inicio").value = fechaSeleccionada;
  el("ei-inicio").value = fechaSeleccionada;
  el("auth-login-pass").value = "";
  el("auth-reg-pass").value = "";
  el("auth-reg-pass2").value = "";
  el("side-session-user").textContent = usuarioObj.usuario;
  el("ajustes-session-user").textContent = usuarioObj.usuario;

  aplicarTemaYPerfil();
  document.body.classList.remove("auth-locked");
  el("auth-screen").hidden = true;
  cambiarVista("hoy");
}

function cerrarSesion() {
  clearTimeout(timerNotaHoy);
  clearTimeout(timerNotaInsp);
  limpiarSesion();
  usuarioActivo = null;
  datos = crearDatosVacios();
  el("hoy-nota-texto").value = "";
  el("insp-nota-texto").value = "";
  el("modal-ajustes").hidden = true;
  el("modal-tarea").hidden = true;
  el("modal-elab").hidden = true;
  el("auth-login-user").value = "";
  el("auth-login-pass").value = "";
  el("auth-reg-user").value = "";
  el("auth-reg-pass").value = "";
  el("auth-reg-pass2").value = "";
  el("sidebar").classList.remove("abierto");
  el("sidebar-backdrop").hidden = true;
  aplicarTemaYPerfil();
  document.body.classList.add("auth-locked");
  el("auth-screen").hidden = false;
  const usuarios = cargarUsuariosAuth();
  cambiarModoAuth(usuarios.length > 0 ? "ingresar" : "crear");
}

function actualizarCamposRango(prefijo) {
  const modo = el(`${prefijo}-modo`).value;
  el(`${prefijo}-fin-wrap`).hidden = modo === "solo";
}

function obtenerTareasDia(clave) {
  return datos.tareas
    .filter((t) => {
      if (t.modo === "solo") return t.inicio === clave;
      return clave >= t.inicio && clave <= t.fin;
    })
    .sort((a, b) => a.hora.localeCompare(b.hora));
}

function estaHecha(tareaId, clave) {
  return Boolean(datos.hechasDiarias[clave] && datos.hechasDiarias[clave][tareaId]);
}

function alternarHecha(tareaId, clave) {
  if (!datos.hechasDiarias[clave]) datos.hechasDiarias[clave] = {};
  if (datos.hechasDiarias[clave][tareaId]) delete datos.hechasDiarias[clave][tareaId];
  else datos.hechasDiarias[clave][tareaId] = true;
  if (Object.keys(datos.hechasDiarias[clave]).length === 0) delete datos.hechasDiarias[clave];
  guardarDatos();
  renderizarTodo();
}

function obtenerElabDia(clave) {
  return datos.elaborados.filter((e) => {
    if (e.fin) return clave >= e.inicio && clave <= e.fin;
    return e.inicio === clave;
  });
}

function calcularProgresoDia(clave) {
  const lista = obtenerTareasDia(clave);
  if (lista.length === 0) return { total: 0, hechas: 0, pct: 0 };
  const hechas = lista.filter((t) => estaHecha(t.id, clave)).length;
  return { total: lista.length, hechas, pct: Math.round((hechas / lista.length) * 100) };
}

function calcularRacha() {
  let racha = 0;
  let cursor = hoyClave;
  for (let i = 0; i < 365; i++) {
    const p = calcularProgresoDia(cursor);
    if (p.total > 0 && p.hechas === p.total) {
      racha++;
      cursor = sumarDias(cursor, -1);
    } else if (i === 0 && p.total === 0) {
      cursor = sumarDias(cursor, -1);
    } else {
      break;
    }
  }
  return racha;
}

function calcularProgresoMes(anio, mes) {
  const ultimoDia = new Date(anio, mes + 1, 0).getDate();
  let total = 0;
  let hechas = 0;
  for (let d = 1; d <= ultimoDia; d++) {
    const c = claveFecha(new Date(anio, mes, d, 12, 0, 0));
    const p = calcularProgresoDia(c);
    total += p.total;
    hechas += p.hechas;
  }
  return total === 0 ? 0 : Math.round((hechas / total) * 100);
}

function renderizarSidebar() {
  const pHoy = calcularProgresoDia(hoyClave);
  const pendHoy = pHoy.total - pHoy.hechas;
  el("nav-hoy-pct").textContent = `${pHoy.pct}%`;
  el("nav-hoy-sub").textContent = pHoy.total === 0
    ? "Sin pendientes hoy"
    : pendHoy === 0 ? "Todo completado" : `${pendHoy} pendiente${pendHoy === 1 ? "" : "s"}`;

  const fHoy = parseFecha(hoyClave);
  const mesActual = fHoy.getMonth();
  const anioActual = fHoy.getFullYear();
  el("nav-cal-mes").textContent = MESES_CORTOS[mesActual];
  const limites = datos.tareas.filter((t) => t.modo === "rango" && t.fin >= hoyClave).length;
  const inicios = datos.tareas.filter((t) => t.inicio === hoyClave).length;
  el("nav-cal-sub").textContent = `${limites} límite${limites === 1 ? "" : "s"} · ${inicios} inicio${inicios === 1 ? "" : "s"}`;

  const calBars = el("nav-cal-bars");
  calBars.replaceChildren();
  for (let i = -3; i <= 3; i++) {
    const c = sumarDias(hoyClave, i);
    const cell = document.createElement("i");
    if (obtenerTareasDia(c).length > 0 || datos.notas[c] || obtenerElabDia(c).length > 0) {
      cell.className = "on";
    }
    calBars.appendChild(cell);
  }

  const fechasSet = new Set([
    ...Object.keys(datos.notas),
    ...datos.tareas.map((t) => t.inicio),
    ...datos.elaborados.map((e) => e.inicio)
  ]);
  const totalReg = datos.tareas.length + datos.elaborados.length + Object.keys(datos.notas).length;
  el("nav-hist-count").textContent = String(totalReg);
  el("nav-hist-sub").textContent = totalReg === 0 ? "Sin registros aún" : `${fechasSet.size} día${fechasSet.size === 1 ? "" : "s"} con datos`;

  const histBars = el("nav-hist-bars");
  histBars.replaceChildren();
  for (let i = 5; i >= 0; i--) {
    const c = sumarDias(hoyClave, -i);
    const b = document.createElement("i");
    const count = obtenerTareasDia(c).length + obtenerElabDia(c).length + (datos.notas[c] ? 1 : 0);
    b.style.height = `${Math.min(10, 3 + count * 2)}px`;
    if (count > 0) b.className = "on";
    histBars.appendChild(b);
  }

  el("side-racha").textContent = `${calcularRacha()} día${calcularRacha() === 1 ? "" : "s"}`;
  el("side-mes-pct").textContent = `${calcularProgresoMes(anioActual, mesActual)}%`;
}

function crearTarjetaTarea(tarea, clave) {
  const hecha = estaHecha(tarea.id, clave);
  const row = document.createElement("div");
  row.className = `task-row${hecha ? " hecha" : ""}`;

  const chk = document.createElement("button");
  chk.type = "button";
  chk.className = `check-btn${hecha ? " on" : ""}`;
  chk.textContent = hecha ? "✓" : "";
  chk.setAttribute("aria-label", hecha ? "Marcar como pendiente" : "Marcar como hecha");
  chk.addEventListener("click", () => alternarHecha(tarea.id, clave));

  const main = document.createElement("div");
  main.className = "item-main";

  const title = document.createElement("div");
  title.className = "item-title";
  title.textContent = tarea.texto;

  const meta = document.createElement("div");
  meta.className = "item-meta";

  const tagHora = document.createElement("span");
  tagHora.className = "tag";
  tagHora.textContent = tarea.hora;
  meta.appendChild(tagHora);

  const tagCat = document.createElement("span");
  tagCat.className = "tag";
  tagCat.textContent = tarea.categoria;
  meta.appendChild(tagCat);

  if (tarea.modo === "rango") {
    const tagRango = document.createElement("span");
    if (clave === tarea.fin) {
      tagRango.className = "tag danger";
      tagRango.textContent = `Límite (${formatearFechaCorta(tarea.inicio)} → ${formatearFechaCorta(tarea.fin)})`;
    } else if (clave === tarea.inicio) {
      tagRango.className = "tag accent";
      tagRango.textContent = `Inicio (${formatearFechaCorta(tarea.inicio)} → ${formatearFechaCorta(tarea.fin)})`;
    } else {
      tagRango.className = "tag warn";
      tagRango.textContent = `Se arrastra (hasta ${formatearFechaCorta(tarea.fin)})`;
    }
    meta.appendChild(tagRango);
  }

  main.append(title, meta);

  const actions = document.createElement("div");
  actions.className = "item-actions";

  const btnEdit = document.createElement("button");
  btnEdit.type = "button";
  btnEdit.className = "mini-btn";
  btnEdit.textContent = "Editar";
  btnEdit.addEventListener("click", () => abrirModalTarea(tarea.id));

  const btnDel = document.createElement("button");
  btnDel.type = "button";
  const confirmando = tareaEliminarPendiente === tarea.id;
  btnDel.className = `mini-btn del${confirmando ? " confirmando" : ""}`;
  btnDel.textContent = confirmando ? "Borrar" : "×";
  btnDel.setAttribute("aria-label", "Eliminar tarea");
  btnDel.addEventListener("click", () => {
    if (tareaEliminarPendiente !== tarea.id) {
      tareaEliminarPendiente = tarea.id;
      clearTimeout(timerTareaEliminar);
      timerTareaEliminar = setTimeout(() => {
        tareaEliminarPendiente = null;
        renderizarTodo();
      }, 3000);
      renderizarTodo();
      return;
    }
    clearTimeout(timerTareaEliminar);
    tareaEliminarPendiente = null;
    datos.tareas = datos.tareas.filter((t) => t.id !== tarea.id);
    for (const k of Object.keys(datos.hechasDiarias)) {
      if (datos.hechasDiarias[k][tarea.id]) {
        delete datos.hechasDiarias[k][tarea.id];
        if (Object.keys(datos.hechasDiarias[k]).length === 0) delete datos.hechasDiarias[k];
      }
    }
    guardarDatos();
    renderizarTodo();
    mostrarToast("Actividad eliminada.");
  });

  actions.append(btnEdit, btnDel);
  row.append(chk, main, actions);
  return row;
}

function crearTarjetaElab(item) {
  const row = document.createElement("div");
  row.className = `elab-row${item.completado ? " hecha" : ""}`;

  const chk = document.createElement("button");
  chk.type = "button";
  chk.className = `check-btn${item.completado ? " on" : ""}`;
  chk.textContent = item.completado ? "✓" : "";
  chk.setAttribute("aria-label", item.completado ? "Reabrir avance" : "Finalizar avance");
  chk.addEventListener("click", () => {
    item.completado = !item.completado;
    guardarDatos();
    renderizarTodo();
  });

  const main = document.createElement("div");
  main.className = "item-main";

  const title = document.createElement("div");
  title.className = "item-title";
  title.textContent = item.texto;

  const meta = document.createElement("div");
  meta.className = "item-meta";

  const tagTipo = document.createElement("span");
  tagTipo.className = "tag accent";
  tagTipo.textContent = item.tipo;
  meta.appendChild(tagTipo);

  const tagFecha = document.createElement("span");
  tagFecha.className = "tag";
  tagFecha.textContent = item.fin
    ? `${formatearFechaCorta(item.inicio)} → ${formatearFechaCorta(item.fin)}`
    : `Inicio ${formatearFechaCorta(item.inicio)}`;
  meta.appendChild(tagFecha);

  main.append(title, meta);

  if (item.detalle) {
    const det = document.createElement("div");
    det.className = "item-detail";
    det.textContent = item.detalle;
    main.appendChild(det);
  }

  const actions = document.createElement("div");
  actions.className = "item-actions";

  const btnEdit = document.createElement("button");
  btnEdit.type = "button";
  btnEdit.className = "mini-btn";
  btnEdit.textContent = "Editar";
  btnEdit.addEventListener("click", () => abrirModalElab(item.id));

  const btnDel = document.createElement("button");
  btnDel.type = "button";
  const confirmando = elabEliminarPendiente === item.id;
  btnDel.className = `mini-btn del${confirmando ? " confirmando" : ""}`;
  btnDel.textContent = confirmando ? "Borrar" : "×";
  btnDel.setAttribute("aria-label", "Eliminar avance");
  btnDel.addEventListener("click", () => {
    if (elabEliminarPendiente !== item.id) {
      elabEliminarPendiente = item.id;
      clearTimeout(timerElabEliminar);
      timerElabEliminar = setTimeout(() => {
        elabEliminarPendiente = null;
        renderizarTodo();
      }, 3000);
      renderizarTodo();
      return;
    }
    clearTimeout(timerElabEliminar);
    elabEliminarPendiente = null;
    datos.elaborados = datos.elaborados.filter((x) => x.id !== item.id);
    guardarDatos();
    renderizarTodo();
    mostrarToast("Avance eliminado.");
  });

  actions.append(btnEdit, btnDel);
  row.append(chk, main, actions);
  return row;
}

function renderizarHoy() {
  const esHoy = fechaSeleccionada === hoyClave;
  el("hoy-eyebrow").textContent = esHoy ? "VISTA DIARIA" : "DÍA SELECCIONADO";
  el("hoy-titulo").textContent = esHoy ? "Hoy" : formatearFechaCorta(fechaSeleccionada);
  el("btn-volver-hoy").hidden = esHoy;

  const p = calcularProgresoDia(fechaSeleccionada);
  const pend = p.total - p.hechas;
  el("hoy-subtitulo").textContent = `${formatearFechaLarga(fechaSeleccionada)} · ${p.hechas} terminada${p.hechas === 1 ? "" : "s"}, ${pend} pendiente${pend === 1 ? "" : "s"}`;

  const circ = 2 * Math.PI * 19;
  el("kpi-ring-fill").setAttribute("stroke-dasharray", circ.toFixed(2));
  el("kpi-ring-fill").setAttribute("stroke-dashoffset", (circ * (1 - p.pct / 100)).toFixed(2));
  el("kpi-progreso-pct").textContent = `${p.pct}%`;

  el("kpi-actividades-ratio").textContent = `${p.hechas}/${p.total}`;
  el("kpi-actividades-sub").textContent = p.total === 0 ? "Sin actividades" : pend === 0 ? "Día completado" : `${pend} pendiente${pend === 1 ? "" : "s"}`;

  const nota = datos.notas[fechaSeleccionada] || "";
  const palabras = contarPalabras(nota);
  el("kpi-nota-estado").textContent = nota.trim() ? "Guardada" : "Vacía";
  el("kpi-nota-palabras").textContent = `${palabras} palabra${palabras === 1 ? "" : "s"}`;

  const elabDia = obtenerElabDia(fechaSeleccionada);
  el("kpi-elab-total").textContent = String(datos.elaborados.length);
  el("kpi-elab-sub").textContent = `${elabDia.length} avance${elabDia.length === 1 ? "" : "s"} vinculado${elabDia.length === 1 ? "" : "s"}`;

  el("hoy-tareas-sub").textContent = `${p.hechas} de ${p.total} terminadas`;

  const tareasDia = obtenerTareasDia(fechaSeleccionada).filter((t) => {
    const hecha = estaHecha(t.id, fechaSeleccionada);
    if (filtroTareas === "pendientes") return !hecha;
    if (filtroTareas === "hechas") return hecha;
    return true;
  });

  const contTareas = el("lista-tareas-hoy");
  contTareas.replaceChildren();
  if (tareasDia.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = filtroTareas === "todas"
      ? "No hay actividades para este día. Agregá una con su fecha de inicio y límite arriba."
      : "No hay actividades con este filtro.";
    contTareas.appendChild(empty);
  } else {
    for (const t of tareasDia) contTareas.appendChild(crearTarjetaTarea(t, fechaSeleccionada));
  }

  const notaArea = el("hoy-nota-texto");
  if (document.activeElement !== notaArea) notaArea.value = nota;
  el("hoy-nota-palabras").textContent = `${palabras} palabra${palabras === 1 ? "" : "s"}`;
  el("hoy-nota-palabras-foot").textContent = `${palabras} palabra${palabras === 1 ? "" : "s"}`;
  const badge = el("hoy-nota-badge");
  badge.textContent = nota.trim() ? "Guardada" : "Vacía";
  badge.className = `pill-status${nota.trim() ? " ok" : ""}`;

  const contElab = el("lista-elab-hoy");
  contElab.replaceChildren();
  if (elabDia.length > 0) {
    for (const item of elabDia) contElab.appendChild(crearTarjetaElab(item));
  }

  renderizarUltimos7();
}

function renderizarUltimos7() {
  const cont = el("ultimos-7-dias");
  cont.replaceChildren();
  for (let i = 6; i >= 0; i--) {
    const c = sumarDias(hoyClave, -i);
    const d = parseFecha(c);
    const p = calcularProgresoDia(c);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `day-chip${c === fechaSeleccionada ? " activo" : ""}`;
    btn.dataset.tilt = "mini";

    const top = document.createElement("div");
    top.className = "day-chip-top";
    const name = document.createElement("span");
    name.className = "day-chip-name";
    name.textContent = c === hoyClave ? "Hoy" : DIAS_CORTOS[d.getDay()];
    const num = document.createElement("span");
    num.className = "day-chip-num";
    num.textContent = String(d.getDate());
    top.append(name, num);

    const bar = document.createElement("div");
    bar.className = "day-bar";
    const fill = document.createElement("i");
    fill.style.width = `${p.pct}%`;
    bar.appendChild(fill);

    const foot = document.createElement("span");
    foot.className = "day-chip-foot";
    foot.textContent = p.total === 0 ? "Sin tareas" : `${p.hechas}/${p.total} (${p.pct}%)`;

    btn.append(top, bar, foot);
    btn.addEventListener("click", () => {
      fechaSeleccionada = c;
      el("t-inicio").value = c;
      el("t-fin").value = sumarDias(c, 2);
      el("eh-inicio").value = c;
      renderizarTodo();
    });
    cont.appendChild(btn);
  }
}

function renderizarCalendario() {
  el("cal-mes-titulo").textContent = `${MESES[calMes]} ${calAnio}`;
  const grid = el("cal-grid");
  grid.replaceChildren();

  const primero = new Date(calAnio, calMes, 1, 12, 0, 0);
  const offsetLunes = (primero.getDay() + 6) % 7;
  const inicioGrid = new Date(calAnio, calMes, 1 - offsetLunes, 12, 0, 0);

  for (let i = 0; i < 42; i++) {
    const d = new Date(inicioGrid.getFullYear(), inicioGrid.getMonth(), inicioGrid.getDate() + i, 12, 0, 0);
    const c = claveFecha(d);
    const otroMes = d.getMonth() !== calMes;
    const tareas = obtenerTareasDia(c);
    const elab = obtenerElabDia(c);
    const tieneNota = Boolean(datos.notas[c]);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cal-cell${otroMes ? " otro-mes" : ""}${c === hoyClave ? " hoy" : ""}${c === inspFecha ? " seleccionado" : ""}`;

    const num = document.createElement("span");
    num.className = "cal-num";
    num.textContent = String(d.getDate());

    const dots = document.createElement("div");
    dots.className = "cal-dots";
    if (tareas.some((t) => t.inicio === c)) {
      const dot = document.createElement("i");
      dot.className = "dot dot-inicio";
      dots.appendChild(dot);
    }
    if (tareas.some((t) => t.modo === "rango" && c > t.inicio && c <= t.fin)) {
      const dot = document.createElement("i");
      dot.className = "dot dot-rango";
      dots.appendChild(dot);
    }
    if (tieneNota) {
      const dot = document.createElement("i");
      dot.className = "dot dot-nota";
      dots.appendChild(dot);
    }
    if (elab.length > 0) {
      const dot = document.createElement("i");
      dot.className = "dot dot-elab";
      dots.appendChild(dot);
    }

    const count = document.createElement("span");
    count.className = "cal-count";
    if (tareas.length > 0) {
      const p = calcularProgresoDia(c);
      count.textContent = `${p.hechas}/${p.total}`;
    } else if (elab.length > 0) {
      count.textContent = `${elab.length} av.`;
    } else {
      count.textContent = "";
    }

    btn.append(num, dots, count);
    btn.addEventListener("click", () => {
      inspFecha = c;
      renderizarCalendario();
    });
    grid.appendChild(btn);
  }

  renderizarInspector();
}

function renderizarInspector() {
  const tareas = obtenerTareasDia(inspFecha);
  const elab = obtenerElabDia(inspFecha);
  const p = calcularProgresoDia(inspFecha);
  el("insp-fecha-titulo").textContent = formatearFechaCorta(inspFecha);
  el("insp-fecha-sub").textContent = `${formatearFechaLarga(inspFecha)} · ${p.hechas}/${p.total}`;

  const contT = el("insp-tareas-lista");
  contT.replaceChildren();
  if (tareas.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = "Sin actividades este día.";
    contT.appendChild(empty);
  } else {
    for (const t of tareas) contT.appendChild(crearTarjetaTarea(t, inspFecha));
  }

  const contE = el("insp-elab-lista");
  contE.replaceChildren();
  if (elab.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = "Sin avances vinculados.";
    contE.appendChild(empty);
  } else {
    for (const e of elab) contE.appendChild(crearTarjetaElab(e));
  }

  const nota = datos.notas[inspFecha] || "";
  const inspArea = el("insp-nota-texto");
  if (document.activeElement !== inspArea) inspArea.value = nota;
  const pal = contarPalabras(nota);
  el("insp-nota-palabras").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
}

function renderizarHistorial() {
  const q = el("hist-buscar").value.trim().toLowerCase();
  const cont = el("lista-historial");
  cont.replaceChildren();

  const fechasSet = new Set();
  for (const t of datos.tareas) fechasSet.add(t.inicio);
  for (const e of datos.elaborados) fechasSet.add(e.inicio);
  for (const k of Object.keys(datos.notas)) fechasSet.add(k);

  const fechas = Array.from(fechasSet).sort((a, b) => b.localeCompare(a));
  let bloquesMostrados = 0;

  for (const c of fechas) {
    const tareas = datos.tareas.filter((t) => t.inicio === c && (!q || t.texto.toLowerCase().includes(q) || t.categoria.toLowerCase().includes(q)));
    const elab = datos.elaborados.filter((e) => e.inicio === c && (!q || e.texto.toLowerCase().includes(q) || e.detalle.toLowerCase().includes(q) || e.tipo.toLowerCase().includes(q)));
    const nota = datos.notas[c] && (!q || datos.notas[c].toLowerCase().includes(q)) ? datos.notas[c] : "";

    const mostrarTareas = (filtroHistorial === "todo" || filtroHistorial === "tareas") && tareas.length > 0;
    const mostrarElab = (filtroHistorial === "todo" || filtroHistorial === "elaborado") && elab.length > 0;
    const mostrarNota = (filtroHistorial === "todo" || filtroHistorial === "notas") && Boolean(nota);

    if (!mostrarTareas && !mostrarElab && !mostrarNota) continue;

    bloquesMostrados++;
    const card = document.createElement("article");
    card.className = "hist-day";

    const head = document.createElement("div");
    head.className = "hist-day-head";
    const title = document.createElement("strong");
    title.textContent = formatearFechaLarga(c);
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn-ghost btn-sm";
    openBtn.textContent = "Abrir día";
    openBtn.addEventListener("click", () => {
      fechaSeleccionada = c;
      el("t-inicio").value = c;
      el("t-fin").value = sumarDias(c, 2);
      el("eh-inicio").value = c;
      cambiarVista("hoy");
    });
    head.append(title, openBtn);
    card.appendChild(head);

    if (mostrarNota) {
      const nBox = document.createElement("div");
      nBox.className = "hist-note-preview";
      nBox.textContent = nota;
      card.appendChild(nBox);
    }

    if (mostrarTareas) {
      const list = document.createElement("div");
      list.className = "item-list";
      for (const t of tareas) list.appendChild(crearTarjetaTarea(t, c));
      card.appendChild(list);
    }

    if (mostrarElab) {
      const list = document.createElement("div");
      list.className = "item-list";
      for (const e of elab) list.appendChild(crearTarjetaElab(e));
      card.appendChild(list);
    }

    cont.appendChild(card);
  }

  el("hist-resumen").textContent = bloquesMostrados === 0
    ? "No hay registros que coincidan con tu búsqueda."
    : `Mostrando ${bloquesMostrados} día${bloquesMostrados === 1 ? "" : "s"} con actividad registrada`;

  if (bloquesMostrados === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = "Todavía no hay registros para mostrar acá.";
    cont.appendChild(empty);
  }
}

function renderizarTodo() {
  renderizarSidebar();
  if (vistaActiva === "hoy") renderizarHoy();
  else if (vistaActiva === "calendario") renderizarCalendario();
  else renderizarHistorial();
}

function cambiarVista(vista) {
  vistaActiva = vista;
  el("vista-hoy").hidden = vista !== "hoy";
  el("vista-calendario").hidden = vista !== "calendario";
  el("vista-historial").hidden = vista !== "historial";

  for (const btn of document.querySelectorAll(".nav-card")) {
    btn.classList.toggle("activo", btn.dataset.vista === vista);
  }

  el("sidebar").classList.remove("abierto");
  el("sidebar-backdrop").hidden = true;
  renderizarTodo();
}

function guardarNota(clave, texto, silencioso) {
  const limpio = String(texto || "");
  if (limpio.trim()) datos.notas[clave] = limpio;
  else delete datos.notas[clave];
  guardarDatos();
  if (!silencioso) mostrarToast("Nota guardada.");
  renderizarSidebar();
  if (vistaActiva === "hoy") {
    const pal = contarPalabras(limpio);
    el("hoy-nota-palabras").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    el("hoy-nota-palabras-foot").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    el("kpi-nota-estado").textContent = limpio.trim() ? "Guardada" : "Vacía";
    el("kpi-nota-palabras").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    const badge = el("hoy-nota-badge");
    badge.textContent = limpio.trim() ? "Guardada" : "Vacía";
    badge.className = `pill-status${limpio.trim() ? " ok" : ""}`;
  } else if (vistaActiva === "calendario") {
    const pal = contarPalabras(limpio);
    el("insp-nota-palabras").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    renderizarCalendario();
  }
}

function renderizarOpcionesAjustes() {
  const temaGrid = el("tema-grid");
  temaGrid.replaceChildren();
  for (const t of TEMAS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tema-btn${perfilDraftTema === t.id ? " activo" : ""}`;
    const dot = document.createElement("span");
    dot.className = "tema-dot";
    dot.style.background = t.accent;
    const label = document.createElement("span");
    label.textContent = t.nombre;
    btn.append(dot, label);
    btn.addEventListener("click", () => {
      perfilDraftTema = t.id;
      renderizarOpcionesAjustes();
    });
    temaGrid.appendChild(btn);
  }

  const avGrid = el("avatar-grid");
  avGrid.replaceChildren();
  for (const a of AVATARES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `avatar-btn${perfilDraftAvatarId === a.id ? " activo" : ""}`;
    btn.style.background = a.bg;
    btn.textContent = a.emoji;
    btn.addEventListener("click", () => {
      perfilDraftAvatarId = a.id;
      renderizarOpcionesAjustes();
    });
    avGrid.appendChild(btn);
  }
}

function abrirModalAjustes() {
  perfilDraftTema = datos.perfil.temaId;
  perfilDraftAvatarId = datos.perfil.avatarId;
  perfilDraftAvatarCustom = datos.perfil.avatarCustom;
  el("perfil-nombre").value = datos.perfil.nombre;
  renderizarOpcionesAjustes();
  el("modal-ajustes").hidden = false;
}

function cerrarModalAjustes() {
  el("modal-ajustes").hidden = true;
}

function abrirModalTarea(id) {
  const t = datos.tareas.find((x) => x.id === id);
  if (!t) return;
  el("et-id").value = t.id;
  el("et-hora").value = t.hora;
  el("et-texto").value = t.texto;
  el("et-modo").value = t.modo;
  el("et-categoria").value = t.categoria;
  el("et-inicio").value = t.inicio;
  el("et-fin").value = t.fin;
  actualizarCamposRango("et");
  el("modal-tarea").hidden = false;
}

function cerrarModalTarea() {
  el("modal-tarea").hidden = true;
}

function abrirModalElab(id) {
  const item = datos.elaborados.find((x) => x.id === id);
  if (!item) return;
  el("ei-id").value = item.id;
  el("ei-texto").value = item.texto;
  el("ei-tipo").value = item.tipo;
  el("ei-inicio").value = item.inicio;
  el("ei-fin").value = item.fin;
  el("ei-detalle").value = item.detalle;
  el("ei-completado").checked = item.completado;
  el("modal-elab").hidden = false;
}

function cerrarModalElab() {
  el("modal-elab").hidden = true;
}

function activarEfecto3D() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest("[data-tilt]");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const max = card.dataset.tilt === "card" ? 4 : 7;
    card.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    card.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
  });

  document.addEventListener("pointerout", (e) => {
    const card = e.target.closest("[data-tilt]");
    if (!card) return;
    if (e.relatedTarget && card.contains(e.relatedTarget)) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
}

function activarAuth() {
  el("auth-tab-ingresar").addEventListener("click", () => cambiarModoAuth("ingresar"));
  el("auth-tab-crear").addEventListener("click", () => cambiarModoAuth("crear"));
  el("auth-login-user").addEventListener("input", () => renderizarUsuariosAuth());

  for (const btn of document.querySelectorAll("[data-toggle-pass]")) {
    btn.addEventListener("click", () => {
      const input = el(btn.dataset.togglePass);
      if (!input) return;
      input.type = input.type === "password" ? "text" : "password";
    });
  }

  el("form-auth-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const usuarioInput = el("auth-login-user").value.trim();
    const pass = el("auth-login-pass").value;
    const claveNorm = normalizarClaveUsuario(usuarioInput);

    if (!claveNorm || !pass) {
      mostrarMensajeAuth("Completá tu usuario y contraseña.", "error");
      return;
    }

    const user = cargarUsuariosAuth().find((u) => u.claveNorm === claveNorm);
    if (!user) {
      mostrarMensajeAuth("Ese usuario no existe en este navegador.", "error");
      return;
    }

    const hash = await hashClave(pass, user.salt);
    if (hash !== user.hash) {
      mostrarMensajeAuth("Contraseña incorrecta.", "error");
      el("auth-login-pass").focus();
      return;
    }

    guardarSesion(user.claveNorm, el("auth-login-recordar").checked);
    abrirSesion(user);
    mostrarToast(`Sesión iniciada como ${user.usuario}.`);
  });

  el("form-auth-registro").addEventListener("submit", async (e) => {
    e.preventDefault();
    const usuario = el("auth-reg-user").value.trim().slice(0, 30);
    const pass = el("auth-reg-pass").value;
    const pass2 = el("auth-reg-pass2").value;
    const claveNorm = normalizarClaveUsuario(usuario);

    if (usuario.length < 2) {
      mostrarMensajeAuth("El usuario debe tener al menos 2 caracteres.", "error");
      return;
    }
    if (pass.length < 4) {
      mostrarMensajeAuth("La contraseña debe tener al menos 4 caracteres.", "error");
      return;
    }
    if (pass !== pass2) {
      mostrarMensajeAuth("Las contraseñas no coinciden.", "error");
      return;
    }

    const usuarios = cargarUsuariosAuth();
    if (usuarios.some((u) => u.claveNorm === claveNorm)) {
      mostrarMensajeAuth("Ese nombre de usuario ya está registrado.", "error");
      return;
    }

    if (usuarios.length === 0) {
      migrarDatosPreviosSiCorresponde(claveNorm, usuario);
    }

    const salt = crearSalt();
    const hash = await hashClave(pass, salt);
    const nuevoUsuario = { usuario, claveNorm, hash, salt, creadoEn: hoyClave };
    usuarios.push(nuevoUsuario);
    guardarUsuariosAuth(usuarios);
    guardarSesion(claveNorm, el("auth-reg-recordar").checked);
    abrirSesion(nuevoUsuario);
    mostrarToast(`Cuenta creada: ${usuario}.`);
  });

  el("side-btn-salir").addEventListener("click", cerrarSesion);
  el("ajustes-btn-salir").addEventListener("click", cerrarSesion);
}

function activarEventosApp() {
  for (const btn of document.querySelectorAll(".nav-card")) {
    btn.addEventListener("click", () => cambiarVista(btn.dataset.vista));
  }

  el("mobile-menu-btn").addEventListener("click", () => {
    el("sidebar").classList.add("abierto");
    el("sidebar-backdrop").hidden = false;
  });

  el("sidebar-backdrop").addEventListener("click", () => {
    el("sidebar").classList.remove("abierto");
    el("sidebar-backdrop").hidden = true;
  });

  el("btn-ir-calendario").addEventListener("click", () => cambiarVista("calendario"));
  el("btn-volver-hoy").addEventListener("click", () => {
    fechaSeleccionada = hoyClave;
    el("t-inicio").value = hoyClave;
    el("t-fin").value = sumarDias(hoyClave, 2);
    el("eh-inicio").value = hoyClave;
    renderizarTodo();
  });

  el("t-modo").addEventListener("change", () => actualizarCamposRango("t"));
  el("et-modo").addEventListener("change", () => actualizarCamposRango("et"));

  el("form-tarea").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = el("t-texto").value.trim().slice(0, 120);
    if (!texto) return;
    const hora = el("t-hora").value || "08:00";
    const modo = el("t-modo").value === "solo" ? "solo" : "rango";
    const categoria = el("t-categoria").value || "General";
    const inicio = el("t-inicio").value || fechaSeleccionada;
    let fin = modo === "solo" ? inicio : (el("t-fin").value || inicio);
    if (fin < inicio) fin = inicio;

    datos.tareas.push({ id: crearId("t"), texto, hora, modo, categoria, inicio, fin });
    guardarDatos();
    el("t-texto").value = "";
    renderizarTodo();
    mostrarToast("Actividad agregada.");
  });

  for (const btn of document.querySelectorAll(".filtro-btn")) {
    btn.addEventListener("click", () => {
      filtroTareas = btn.dataset.filtro;
      for (const b of document.querySelectorAll(".filtro-btn")) {
        b.classList.toggle("activo", b === btn);
      }
      renderizarHoy();
    });
  }

  el("hoy-nota-texto").addEventListener("input", (e) => {
    const pal = contarPalabras(e.target.value);
    el("hoy-nota-palabras").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    el("hoy-nota-palabras-foot").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    clearTimeout(timerNotaHoy);
    timerNotaHoy = setTimeout(() => guardarNota(fechaSeleccionada, e.target.value, true), 450);
  });

  el("btn-guardar-nota").addEventListener("click", () => {
    clearTimeout(timerNotaHoy);
    guardarNota(fechaSeleccionada, el("hoy-nota-texto").value, false);
  });

  el("form-elab-hoy").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = el("eh-texto").value.trim().slice(0, 120);
    if (!texto) return;
    const tipo = el("eh-tipo").value || "Proyecto";
    const inicio = el("eh-inicio").value || fechaSeleccionada;
    let fin = el("eh-fin").value || "";
    if (fin && fin < inicio) fin = inicio;
    const detalle = el("eh-detalle").value.trim();

    datos.elaborados.unshift({ id: crearId("e"), texto, tipo, inicio, fin, detalle, completado: false });
    guardarDatos();
    el("eh-texto").value = "";
    el("eh-fin").value = "";
    el("eh-detalle").value = "";
    renderizarTodo();
    mostrarToast("Avance registrado.");
  });

  el("btn-cal-prev").addEventListener("click", () => {
    calMes--;
    if (calMes < 0) {
      calMes = 11;
      calAnio--;
    }
    renderizarCalendario();
  });

  el("btn-cal-next").addEventListener("click", () => {
    calMes++;
    if (calMes > 11) {
      calMes = 0;
      calAnio++;
    }
    renderizarCalendario();
  });

  el("btn-cal-hoy").addEventListener("click", () => {
    const f = parseFecha(hoyClave);
    calAnio = f.getFullYear();
    calMes = f.getMonth();
    inspFecha = hoyClave;
    renderizarCalendario();
  });

  el("btn-insp-abrir-dia").addEventListener("click", () => {
    fechaSeleccionada = inspFecha;
    el("t-inicio").value = inspFecha;
    el("t-fin").value = sumarDias(inspFecha, 2);
    el("eh-inicio").value = inspFecha;
    cambiarVista("hoy");
  });

  el("insp-nota-texto").addEventListener("input", (e) => {
    const pal = contarPalabras(e.target.value);
    el("insp-nota-palabras").textContent = `${pal} palabra${pal === 1 ? "" : "s"}`;
    clearTimeout(timerNotaInsp);
    timerNotaInsp = setTimeout(() => guardarNota(inspFecha, e.target.value, true), 450);
  });

  el("btn-insp-guardar-nota").addEventListener("click", () => {
    clearTimeout(timerNotaInsp);
    guardarNota(inspFecha, el("insp-nota-texto").value, false);
  });

  el("hist-buscar").addEventListener("input", renderizarHistorial);
  for (const btn of document.querySelectorAll(".hist-filtro-btn")) {
    btn.addEventListener("click", () => {
      filtroHistorial = btn.dataset.hfiltro;
      for (const b of document.querySelectorAll(".hist-filtro-btn")) {
        b.classList.toggle("activo", b === btn);
      }
      renderizarHistorial();
    });
  }

  el("btn-abrir-perfil").addEventListener("click", abrirModalAjustes);
  el("btn-cerrar-ajustes").addEventListener("click", cerrarModalAjustes);
  el("modal-ajustes").addEventListener("click", (e) => {
    if (e.target === el("modal-ajustes")) cerrarModalAjustes();
  });

  el("btn-avatar-upload").addEventListener("click", () => el("avatar-upload-input").click());
  el("btn-avatar-quitar").addEventListener("click", () => {
    perfilDraftAvatarId = "inicial";
    perfilDraftAvatarCustom = "";
    renderizarOpcionesAjustes();
  });

  el("avatar-upload-input").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        perfilDraftAvatarCustom = canvas.toDataURL("image/jpeg", 0.82);
        perfilDraftAvatarId = "upload";
        mostrarToast("Foto lista. Tocá Guardar cambios.");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  });

  el("form-perfil").addEventListener("submit", (e) => {
    e.preventDefault();
    datos.perfil.nombre = el("perfil-nombre").value.trim().slice(0, 40);
    datos.perfil.temaId = perfilDraftTema;
    datos.perfil.avatarId = perfilDraftAvatarId;
    datos.perfil.avatarCustom = perfilDraftAvatarCustom;
    guardarDatos();
    aplicarTemaYPerfil();
    cerrarModalAjustes();
    mostrarToast("Perfil actualizado.");
  });

  el("btn-cerrar-modal-tarea").addEventListener("click", cerrarModalTarea);
  el("btn-cancelar-modal-tarea").addEventListener("click", cerrarModalTarea);
  el("modal-tarea").addEventListener("click", (e) => {
    if (e.target === el("modal-tarea")) cerrarModalTarea();
  });

  el("form-editar-tarea").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = el("et-id").value;
    const t = datos.tareas.find((x) => x.id === id);
    if (!t) return;
    t.hora = el("et-hora").value || "08:00";
    t.texto = el("et-texto").value.trim().slice(0, 120) || t.texto;
    t.modo = el("et-modo").value === "solo" ? "solo" : "rango";
    t.categoria = el("et-categoria").value || "General";
    t.inicio = el("et-inicio").value || t.inicio;
    t.fin = t.modo === "solo" ? t.inicio : (el("et-fin").value || t.inicio);
    if (t.fin < t.inicio) t.fin = t.inicio;
    guardarDatos();
    cerrarModalTarea();
    renderizarTodo();
    mostrarToast("Actividad actualizada.");
  });

  el("btn-cerrar-modal-elab").addEventListener("click", cerrarModalElab);
  el("btn-cancelar-modal-elab").addEventListener("click", cerrarModalElab);
  el("modal-elab").addEventListener("click", (e) => {
    if (e.target === el("modal-elab")) cerrarModalElab();
  });

  el("form-editar-elab").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = el("ei-id").value;
    const item = datos.elaborados.find((x) => x.id === id);
    if (!item) return;
    item.texto = el("ei-texto").value.trim().slice(0, 120) || item.texto;
    item.tipo = el("ei-tipo").value || "Proyecto";
    item.inicio = el("ei-inicio").value || item.inicio;
    item.fin = el("ei-fin").value || "";
    if (item.fin && item.fin < item.inicio) item.fin = item.inicio;
    item.detalle = el("ei-detalle").value.trim();
    item.completado = el("ei-completado").checked;
    guardarDatos();
    cerrarModalElab();
    renderizarTodo();
    mostrarToast("Avance actualizado.");
  });

  el("btn-exportar").addEventListener("click", () => {
    const nombre = usuarioActivo ? usuarioActivo.claveNorm : "agenda";
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mi-agenda-${nombre}-${hoyClave}.json`;
    a.click();
    URL.revokeObjectURL(url);
    mostrarToast("Copia exportada.");
  });

  el("btn-importar").addEventListener("click", () => el("input-importar").click());
  el("input-importar").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        datos = normalizarDatos(parsed);
        guardarDatos();
        aplicarTemaYPerfil();
        renderizarTodo();
        mostrarToast("Datos importados.");
      } catch {
        mostrarToast("El archivo JSON no es válido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      cerrarModalAjustes();
      cerrarModalTarea();
      cerrarModalElab();
    }
  });
}

function iniciarAutenticacion() {
  const sesionNorm = leerSesion();
  const usuarios = cargarUsuariosAuth();
  if (sesionNorm) {
    const encontrado = usuarios.find((u) => u.claveNorm === sesionNorm);
    if (encontrado) {
      abrirSesion(encontrado);
      return;
    }
    limpiarSesion();
  }
  aplicarTemaYPerfil();
  document.body.classList.add("auth-locked");
  el("auth-screen").hidden = false;
  cambiarModoAuth(usuarios.length > 0 ? "ingresar" : "crear");
}

setInterval(() => {
  const nuevo = claveFecha(new Date());
  if (nuevo !== hoyClave) {
    const estabaEnHoy = fechaSeleccionada === hoyClave;
    hoyClave = nuevo;
    if (estabaEnHoy) fechaSeleccionada = hoyClave;
    if (usuarioActivo) renderizarTodo();
  }
}, 60000);

el("t-inicio").value = fechaSeleccionada;
el("t-fin").value = sumarDias(fechaSeleccionada, 2);
el("eh-inicio").value = fechaSeleccionada;
el("ei-inicio").value = fechaSeleccionada;
actualizarCamposRango("t");
activarEfecto3D();
activarAuth();
activarEventosApp();
iniciarAutenticacion();