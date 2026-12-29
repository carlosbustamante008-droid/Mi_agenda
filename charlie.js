(function () {
  const CHARLIE_PREFS_KEY = "mi_agenda_charlie_prefs_v2";
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const MODOS_ENVIO = [
    { id: "manual", label: "Envío: Manual", ms: 0 },
    { id: "4s", label: "Auto: 4 s", ms: 4000 },
    { id: "6s", label: "Auto: 6 s", ms: 6000 }
  ];
  const DIAS_MAP = {
    domingo: 0,
    lunes: 1,
    martes: 2,
    miercoles: 3,
    jueves: 4,
    viernes: 5,
    sabado: 6
  };

  let prefs = { vozSalida: true, modoEnvio: "manual" };
  try {
    const raw = localStorage.getItem(CHARLIE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.vozSalida === "boolean") prefs.vozSalida = parsed.vozSalida;
      if (MODOS_ENVIO.some((m) => m.id === parsed.modoEnvio)) prefs.modoEnvio = parsed.modoEnvio;
    }
  } catch {
    prefs = { vozSalida: true, modoEnvio: "manual" };
  }

  let abierto = false;
  let sesionVoz = false;
  let micSilenciado = false;
  let hablando = false;
  let captando = false;
  let rec = null;
  let borradorBase = "";
  let finalesSesion = "";
  let parcialSesion = "";
  let timerReinicio = null;
  let timerCaptando = null;
  let timerCountdown = null;
  let timerStream = null;
  let timerHabla = null;
  let timerReciclarEdicion = null;
  let vocesCargadas = [];
  let enviando = false;
  let ultimoInicioMs = 0;

  function guardarPrefs() {
    try {
      localStorage.setItem(CHARLIE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      return;
    }
  }

  function modoActual() {
    return MODOS_ENVIO.find((m) => m.id === prefs.modoEnvio) || MODOS_ENVIO[0];
  }

  function crearSvg(paths, viewBox) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", viewBox || "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    for (const def of paths) {
      const node = document.createElementNS(ns, def.tag);
      for (const [k, v] of Object.entries(def.attrs)) node.setAttribute(k, v);
      svg.appendChild(node);
    }
    return svg;
  }

  function quitarTildes(texto) {
    return String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function capitalizar(texto) {
    const limpio = String(texto || "").trim();
    if (!limpio) return "";
    return limpio.charAt(0).toUpperCase() + limpio.slice(1);
  }

  function mejorarRedaccion(texto) {
    let out = String(texto || "").trim().replace(/\s+/g, " ");
    const reemplazos = [
      [/\bdia\b/gi, "día"],
      [/\bdias\b/gi, "días"],
      [/\bmas\b/gi, "más"],
      [/\bmanana\b/gi, "mañana"],
      [/\bdespues\b/gi, "después"],
      [/\btambien\b/gi, "también"],
      [/\btodavia\b/gi, "todavía"],
      [/\bfacil\b/gi, "fácil"],
      [/\brapido\b/gi, "rápido"],
      [/\bdificil\b/gi, "difícil"],
      [/\bultimo\b/gi, "último"],
      [/\bultima\b/gi, "última"],
      [/\bproximo\b/gi, "próximo"],
      [/\bproxima\b/gi, "próxima"],
      [/\bpagina\b/gi, "página"],
      [/\bcodigo\b/gi, "código"],
      [/\bcalculo\b/gi, "cálculo"],
      [/\bfisica\b/gi, "física"],
      [/\bnumero\b/gi, "número"],
      [/\baqui\b/gi, "aquí"],
      [/\bademas\b/gi, "además"],
      [/\bya\s+este\b/gi, "ya esté"]
    ];
    for (const [re, rep] of reemplazos) {
      out = out.replace(re, (m) => {
        if (m.charAt(0) === m.charAt(0).toUpperCase() && m.charAt(0) !== m.charAt(0).toLowerCase()) {
          return rep.charAt(0).toUpperCase() + rep.slice(1);
        }
        return rep;
      });
    }
    out = out.replace(/^[,;:\s-]+/, "").replace(/[,;:\s-]+$/, "");
    out = capitalizar(out);
    if (out && !/[.!?]$/.test(out)) out += ".";
    return out;
  }

  function quitarSlicePorMatch(original, match) {
    const inicio = match.index;
    const fin = inicio + match[0].length;
    return `${original.slice(0, inicio)} ${original.slice(fin)}`.replace(/\s+/g, " ").trim();
  }

  function proximoDiaSemana(nombreNorm) {
    const objetivo = DIAS_MAP[nombreNorm];
    if (objetivo === undefined) return hoyClave;
    const d = parseFecha(hoyClave);
    let diff = (objetivo - d.getDay() + 7) % 7;
    if (diff === 0) diff = 7;
    return sumarDias(hoyClave, diff);
  }

  function detectarCategoria(texto) {
    const norm = quitarTildes(texto).toLowerCase();
    if (/\b(facultad|facu|clase|examen|parcial|final|estudi|calculo|fisica|algoritmo|algebra|java|sql|ingles|materia|tp|practico)\b/.test(norm)) {
      return "Facultad";
    }
    if (/\b(trabajo|cliente|reunion|oficina|jefe|entrega|factura|presupuesto|sueldo)\b/.test(norm)) {
      return "Trabajo";
    }
    if (/\b(proyecto|app|pagina|web|github|codigo|program|disen|blender|sistema|asistente)\b/.test(norm)) {
      return "Proyecto";
    }
    if (/\b(cama|pieza|cuarto|limpi|bano|casa|cocin|gym|gimnasio|ejercicio|correr|futbol|medico|dentista|comprar|compras|ropa|dormir|lavar|patio)\b/.test(norm)) {
      return "Personal";
    }
    return "General";
  }

  function detectarTipoProyecto(texto) {
    const norm = quitarTildes(texto).toLowerCase();
    if (/\b(codigo|program|script|js|html|css|php|sql|java|python|bug|web|app|api)\b/.test(norm)) return "Código";
    if (/\b(estudi|examen|parcial|calculo|fisica|clase|apunte|ingles|facultad)\b/.test(norm)) return "Estudio";
    return "Proyecto";
  }

  function limpiarWakeWord(texto) {
    const base = String(texto || "").trim().normalize("NFC");
    const norm = quitarTildes(base).toLowerCase();
    const m = norm.match(/^(?:(?:che|hola|oye|hey|ok|buenas)\s+)?(?:charl(?:ie|y|i|e)|chali)(?:\s*[,.:;!?-]\s*|\s+)?/i);
    if (!m) return base;
    return base.slice(m[0].length).trim();
  }

  function separarNota(texto) {
    const base = String(texto || "").trim().normalize("NFC");
    const norm = quitarTildes(base).toLowerCase();

    const p1 = /(?:\s+y\s+|\s*[,;.]\s*)(?:(?:me\s+)?(?:puedes?|podes|quiero\s+que(?:\s+me)?)\s+)?(?:pon(?:er(?:me|lo|la)?|e)|agreg(?:a|ar|ues)|anot(?:a|ar|es)|guard(?:a|ar|es)|dej(?:a|ar|es)|escrib(?:i|ir|as)|coloc(?:a|ar|ques))?\s*(?:en\s+(?:las?\s+)?notas?|una?\s+nota(?:\s+que\s+diga)?|notas?\s*:)\s*(?:que\s+|diciendo\s+que\s+|diciendo\s+|sobre\s+|:\s*)?/i;
    const m1 = norm.match(p1);
    if (m1) {
      return {
        principal: base.slice(0, m1.index).trim(),
        nota: base.slice(m1.index + m1[0].length).trim()
      };
    }

    const p2 = /(?:\s+y\s+|\s*[,;.]\s*)(?:anot(?:a|ar)|apunt(?:a|ar)|dej(?:a|ar)\s+escrito)\s+(?:que\s+)?/i;
    const m2 = norm.match(p2);
    if (m2) {
      return {
        principal: base.slice(0, m2.index).trim(),
        nota: base.slice(m2.index + m2[0].length).trim()
      };
    }

    return { principal: base, nota: "" };
  }

  function extraerHora(texto) {
    let base = texto;
    let hora = "08:00";
    const norm = quitarTildes(base).toLowerCase();
    const m = norm.match(/\ba\s+las?\s+(\d{1,2})(?::(\d{2})|\s+y\s+(media|cuarto))?(?:\s+de\s+la\s+(manana|tarde|noche)|\s*(am|pm))?\b/i);
    if (m) {
      let h = parseInt(m[1], 10);
      const min = m[2] ? parseInt(m[2], 10) : m[3] === "media" ? 30 : m[3] === "cuarto" ? 15 : 0;
      const periodo = (m[4] || m[5] || "").toLowerCase();
      if ((periodo === "noche" || periodo === "am") && h === 12) h = 0;
      else if ((periodo === "tarde" || periodo === "noche" || periodo === "pm") && h >= 1 && h <= 11) h += 12;
      if (h >= 0 && h <= 23 && min >= 0 && min <= 59) {
        hora = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
        base = quitarSlicePorMatch(base, m);
      }
    }
    return { texto: base, hora };
  }

  function extraerFechasYRecurrencia(texto) {
    let base = texto;
    let esDiaria = false;
    let modo = "solo";
    let inicio = hoyClave;
    let fin = "";

    const reDiaria = /(?:para\s+|por\s+)?(?:todos?\s+los?\s+dias|cada\s+dia|diariamente|de\s+forma\s+diaria|diaria(?:s)?)\b/i;
    let m = quitarTildes(base).toLowerCase().match(reDiaria);
    if (m) {
      esDiaria = true;
      modo = "rango";
      base = quitarSlicePorMatch(base, m);
    }

    m = quitarTildes(base).toLowerCase().match(/(?:a\s+partir\s+de|desde)\s+manana\b/i);
    if (m) {
      inicio = sumarDias(hoyClave, 1);
      base = quitarSlicePorMatch(base, m);
    }

    m = quitarTildes(base).toLowerCase().match(/(?:por|durante)\s+(\d{1,3})\s+(dias?|semanas?)\b/i);
    if (m) {
      const n = parseInt(m[1], 10);
      const dias = m[2].startsWith("semana") ? n * 7 : n;
      modo = "rango";
      fin = sumarDias(inicio, Math.max(0, dias - 1));
      base = quitarSlicePorMatch(base, m);
    }

    m = quitarTildes(base).toLowerCase().match(/hasta\s+(?:el\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/i);
    if (m) {
      modo = "rango";
      fin = proximoDiaSemana(m[1]);
      base = quitarSlicePorMatch(base, m);
    }

    m = quitarTildes(base).toLowerCase().match(/(?:para\s+)?pasado\s+manana\b/i);
    if (m) {
      inicio = sumarDias(hoyClave, 2);
      base = quitarSlicePorMatch(base, m);
    } else {
      m = quitarTildes(base).toLowerCase().match(/(?:para\s+)?manana\b/i);
      if (m) {
        inicio = sumarDias(hoyClave, 1);
        base = quitarSlicePorMatch(base, m);
      } else {
        m = quitarTildes(base).toLowerCase().match(/(?:para\s+)?hoy\b/i);
        if (m) {
          inicio = hoyClave;
          base = quitarSlicePorMatch(base, m);
        } else {
          m = quitarTildes(base).toLowerCase().match(/(?:para\s+)?el\s+(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/i);
          if (m) {
            inicio = proximoDiaSemana(m[1]);
            base = quitarSlicePorMatch(base, m);
          }
        }
      }
    }

    if (esDiaria) fin = sumarDias(inicio, 365);
    else if (modo === "solo") fin = inicio;
    else if (!fin || fin < inicio) fin = inicio;

    return { texto: base, esDiaria, modo, inicio, fin };
  }

  function limpiarTitulo(texto, esProyecto) {
    let base = String(texto || "").trim();
    const prefijos = [
      /^quiero\s+que\s+/i,
      /^necesito\s+que\s+/i,
      /^me\s+gustar[ií]a\s+que\s+/i,
      /^(?:pod[eé]s|puedes|podr[ií]as)\s+/i,
      /^por\s+favor\s+/i,
      /^me\s+/i,
      /^(?:elabores|elaborame|elabor[aá]|elaborar|crees|creame|cre[aá]|crear|agregues|agregame|agreg[aá]|agregar|armes|armame|arm[aá]|armar|hagas|haceme|pongas|poneme|a[nñ]adas|a[nñ]adime|a[nñ]ad[ií]|a[nñ]adir|programes|programame|program[aá]|programar|registres|registrame|registr[aá]|registrar|recordame|record[aá]|recu[eé]rdame|recuerda|tengo\s+que|hay\s+que)\s+/i,
      esProyecto
        ? /^(?:un|una|el|la|un\s+nuevo|una\s+nueva)\s+(?:proyecto|avance|elaborado)\s+/i
        : /^(?:un|una|el|la|un\s+nuevo|una\s+nueva)\s+(?:tarea|actividad|recordatorio|h[aá]bito|rutina)\s+/i,
      esProyecto
        ? /^(?:proyecto|avance|elaborado)\s+/i
        : /^(?:tarea|actividad|recordatorio|h[aá]bito|rutina)\s+/i,
      /^(?:que\s+sea|que\s+se\s+llame|llamad[oa]|titulad[oa]|de\s+t[ií]tulo|para|de|con|en\s+elaborado|en\s+proyectos?)\s+/i
    ];

    for (let i = 0; i < 10; i++) {
      let cambio = false;
      for (const re of prefijos) {
        if (re.test(base)) {
          base = base.replace(re, "").trim();
          cambio = true;
        }
      }
      if (!cambio) break;
    }

    base = base.replace(/^[,;:\s-]+/, "").replace(/(?:\s+(?:y|para|de|en|con))?\s*[,;:.!?-]*$/i, "").trim();
    return capitalizar(base).slice(0, 120);
  }

  function agregarLineaNota(clave, linea) {
    const actual = (datos.notas[clave] || "").trim();
    datos.notas[clave] = actual ? `${actual}\n${linea}` : linea;
  }

  function guardarNotaElaborada(textoNota, tituloContexto, fechaBase) {
    const limpio = String(textoNota || "").trim().normalize("NFC");
    if (!limpio) return { guardoHoy: false, guardoManana: false };

    const norm = quitarTildes(limpio).toLowerCase();
    const reSplit = /(?:,?\s*\b(?:pero|aunque|y|para)\b\s+)?(?:que\s+)?\b(al\s+otro\s+dia|al\s+dia\s+siguiente|manana)\b\s*(?:,?\s*(?:cuando|despues\s+de|una\s+vez)\s+[^,.]*?\s+)?(?:(?:que\s+)?(?:ya\s+)?(?:se\s+)?(?:hayas?|hagas?|hice|hecho|termines?|terminado|completes?|completado)\s*)*/i;
    const m = norm.match(reSplit);

    if (m && m.index > 3) {
      const parteBase = limpio.slice(0, m.index).trim();
      let parteSiguiente = limpio.slice(m.index + m[0].length).trim().replace(/^que\s+/i, "");
      if (m[0].toLowerCase().includes("ya ") && !/^ya\s+/i.test(parteSiguiente)) {
        parteSiguiente = `ya ${parteSiguiente}`;
      }

      const claveSig = sumarDias(fechaBase, 1);
      if (parteBase) {
        const lineaBase = tituloContexto
          ? `• ${tituloContexto}: ${mejorarRedaccion(parteBase)}`
          : `• ${mejorarRedaccion(parteBase)}`;
        agregarLineaNota(fechaBase, lineaBase);
      }
      if (parteSiguiente) {
        const lineaSig = tituloContexto
          ? `• ${tituloContexto} (seguimiento): ${mejorarRedaccion(parteSiguiente)}`
          : `• Seguimiento: ${mejorarRedaccion(parteSiguiente)}`;
        agregarLineaNota(claveSig, lineaSig);
      }
      return { guardoHoy: Boolean(parteBase), guardoManana: Boolean(parteSiguiente) };
    }

    const linea = tituloContexto
      ? `• ${tituloContexto}: ${mejorarRedaccion(limpio)}`
      : `• ${mejorarRedaccion(limpio)}`;
    agregarLineaNota(fechaBase, linea);
    return { guardoHoy: true, guardoManana: false };
  }

  function procesarComando(entradaOriginal) {
    const sinWake = limpiarWakeWord(entradaOriginal);
    if (!sinWake) {
      return {
        texto: "Acá estoy. Hablame con calma, no se va a cortar ni enviar hasta que vos quieras.",
        acciones: []
      };
    }

    const normTotal = quitarTildes(sinWake).toLowerCase();

    if (/^(?:hola|buenas|hey|che|ola|que\s+tal|como\s+estas|todo\s+bien|buen\s+dia|buenas\s+tardes|buenas\s+noches)[!?. ,]*$/.test(normTotal)) {
      return {
        texto: "Hola, acá estoy. Contame qué querés organizar hoy: una tarea, un proyecto o una nota.",
        acciones: []
      };
    }

    if (/\b(me\s+escuchas|probando|prueba\s+de\s+voz|funciona|charla\s+continua)\b/.test(normTotal) && !/\b(tarea|nota|proyecto|avance)\b/.test(normTotal)) {
      return {
        texto: "Sí, te escucho perfecto. Podés hacer pausas tranquilo mientras pensás; cuando termines tocás Enviar o activás Auto 4 segundos arriba.",
        acciones: []
      };
    }

    if (/\b(gracias|muchas\s+gracias|genial|buenisimo|joya|excelente)\b/.test(normTotal) && normTotal.split(/\s+/).length <= 5) {
      return {
        texto: "De nada. Decime si querés sumar algo más.",
        acciones: []
      };
    }

    if (/\b(dame\s+una\s+idea|sugerencia|con\s+que\s+arranco|por\s+donde\s+empiezo|que\s+me\s+recomendas)\b/.test(normTotal)) {
      const pend = obtenerTareasDia(hoyClave).filter((t) => !estaHecha(t.id, hoyClave));
      if (pend.length > 0) {
        return {
          texto: `Te tiro una concreta para arrancar ahora: «${pend[0].texto}» (${pend[0].hora}). Si la sacás de encima primero, te queda el resto del día más liviano. ¿Querés que te deje una nota o la marcamos después?`,
          acciones: [{ label: "Ver Hoy", fn: () => { fechaSeleccionada = hoyClave; cambiarVista("hoy"); cerrarOverlay(); } }]
        };
      }
      const activos = datos.elaborados.filter((e) => !e.completado);
      if (activos.length > 0) {
        return {
          texto: `Hoy no tenés tareas pendientes, así que te sugiero avanzar 20 minutos con tu proyecto «${activos[0].texto}». ¿Querés que te cree una tarea rápida para eso?`,
          acciones: []
        };
      }
      return {
        texto: "Arranquemos simple: definí una sola tarea clave para hoy y te la agendo con horario. ¿Con qué querés empezar?",
        acciones: []
      };
    }

    if (/\b(abr[ií]|mostrar|ver|ir\s+a)\s+(el\s+)?calendario\b/.test(normTotal)) {
      cambiarVista("calendario");
      cerrarOverlay();
      return { texto: "Listo, te abrí el Calendario.", acciones: [] };
    }
    if (/\b(abr[ií]|mostrar|ver|ir\s+a)\s+(el\s+)?historial\b/.test(normTotal)) {
      cambiarVista("historial");
      cerrarOverlay();
      return { texto: "Listo, te abrí el Historial.", acciones: [] };
    }
    if (/\b(abr[ií]|mostrar|ver|ir\s+a)\s+(la\s+vista\s+de\s+)?hoy\b/.test(normTotal)) {
      fechaSeleccionada = hoyClave;
      cambiarVista("hoy");
      cerrarOverlay();
      return { texto: "Listo, volvimos a la vista de Hoy.", acciones: [] };
    }

    if (/\b(que\s+tengo|mis\s+tareas|resumen|pendientes|cuantas\s+tareas)\b/.test(normTotal)) {
      const esManana = /\bmanana\b/.test(normTotal);
      const clave = esManana ? sumarDias(hoyClave, 1) : hoyClave;
      const etiqueta = esManana ? "mañana" : "hoy";
      const tareas = obtenerTareasDia(clave);
      const pend = tareas.filter((t) => !estaHecha(t.id, clave));
      const nota = (datos.notas[clave] || "").trim();
      const elab = obtenerElabDia(clave);

      if (tareas.length === 0 && !nota && elab.length === 0) {
        return {
          texto: `Para ${etiqueta} todavía no tenés nada cargado. Si querés decime una tarea o nota y la armo al toque.`,
          acciones: []
        };
      }

      const partes = [];
      if (tareas.length > 0) {
        const nombres = pend.slice(0, 4).map((t) => `• ${t.hora} — ${t.texto}`).join("\n");
        partes.push(`Para ${etiqueta} tenés ${pend.length} pendiente${pend.length === 1 ? "" : "s"} de ${tareas.length}:\n${nombres || "Todas completadas."}`);
      }
      if (elab.length > 0) partes.push(`Avances o proyectos vinculados: ${elab.length}.`);
      if (nota) partes.push("Además ya tenés una nota guardada para ese día.");

      return {
        texto: partes.join("\n\n"),
        acciones: [{ label: esManana ? "Ver en calendario" : "Ir a Hoy", fn: () => {
          if (esManana) {
            inspFecha = clave;
            cambiarVista("calendario");
          } else {
            fechaSeleccionada = hoyClave;
            cambiarVista("hoy");
          }
          cerrarOverlay();
        } }]
      };
    }

    if (/^(?:complet[aá]|marc[aá](?:\s+como\s+hech[oa])?|termin[eé]|ya\s+hice)\b/.test(normTotal)) {
      const consulta = normTotal
        .replace(/^(?:complet[aá]|marc[aá](?:\s+como\s+hech[oa])?|termin[eé]|ya\s+hice)\s+/, "")
        .replace(/^(?:la\s+|el\s+)?(?:tarea|actividad)\s+/, "")
        .trim();
      const palabras = consulta.split(/\s+/).filter((p) => p.length >= 3);
      const tareasHoy = obtenerTareasDia(hoyClave);
      let mejor = null;
      let mejorScore = 0;

      for (const t of tareasHoy) {
        const tNorm = quitarTildes(t.texto).toLowerCase();
        const score = palabras.filter((p) => tNorm.includes(p)).length;
        if (score > mejorScore) {
          mejorScore = score;
          mejor = t;
        }
      }

      if (!mejor || mejorScore === 0) {
        return {
          texto: "No encontré una tarea con ese nombre para hoy. Probá decirme el nombre exacto o preguntame qué tenés hoy.",
          acciones: []
        };
      }

      if (!estaHecha(mejor.id, hoyClave)) {
        alternarHecha(mejor.id, hoyClave);
      }
      return {
        texto: `Hecho, marqué «${mejor.texto}» como completada.`,
        acciones: []
      };
    }

    const { principal, nota } = separarNota(sinWake);
    const normPrin = quitarTildes(principal).toLowerCase();

    const soloNotaMatch = normPrin.match(/^(?:quiero\s+que\s+(?:me\s+)?)?(?:anot[aá]|agreg[aá]|pon[eé]|escrib[ií]|guard[aá]|dej[aá])?\s*(?:en\s+(?:las?\s+)?notas?|una?\s+nota|nota)\s*(?:que\s+|diciendo\s+que\s+|:\s*)?([\s\S]*)$/i);
    if (!nota && soloNotaMatch && /^(?:anot|agreg.*nota|pon.*nota|escrib.*nota|guard.*nota|dej.*nota|en\s+las?\s+notas?|una?\s+nota|nota\s*:)/.test(normPrin)) {
      const f = extraerFechasYRecurrencia(principal);
      const rawNota = f.texto
        .replace(/^(?:quiero\s+que\s+(?:me\s+)?)?(?:anot[aá]|agreg[aá]|pon[eé]|escrib[ií]|guard[aá]|dej[aá])?\s*(?:en\s+(?:las?\s+)?notas?|una?\s+nota|nota)\s*(?:que\s+|diciendo\s+que\s+|:\s*)?/i, "")
        .trim();
      if (!rawNota) {
        return { texto: "Decime qué querés dejar escrito en la nota.", acciones: [] };
      }
      const resNota = guardarNotaElaborada(rawNota, "", f.inicio);
      guardarDatos();
      renderizarTodo();
      const donde = resNota.guardoHoy && resNota.guardoManana
        ? "hoy y mañana"
        : resNota.guardoManana ? "mañana" : formatearFechaCorta(f.inicio);
      return {
        texto: `Listo, guardé la nota elaborada en ${donde}.`,
        acciones: [{ label: "Ver Hoy", fn: () => { fechaSeleccionada = hoyClave; cambiarVista("hoy"); cerrarOverlay(); } }]
      };
    }

    const esProyecto = /\b(proyecto|avance|elaborado)\b/.test(normPrin);
    if (esProyecto) {
      let cuerpo = principal;
      let detalleExtra = "";
      const normBody = quitarTildes(cuerpo).toLowerCase();
      const mDet = normBody.match(/(?:\s+con\s+(?:el\s+)?detalle\s+|\s+detalle\s*:|\s+descripci[oó]n\s*:|\s+que\s+incluya\s+)/i);
      if (mDet) {
        detalleExtra = mejorarRedaccion(cuerpo.slice(mDet.index + mDet[0].length));
        cuerpo = cuerpo.slice(0, mDet.index).trim();
      }

      const fechas = extraerFechasYRecurrencia(cuerpo);
      const titulo = limpiarTitulo(fechas.texto, true);
      if (!titulo) {
        return { texto: "Decime cómo querés llamar al proyecto o avance.", acciones: [] };
      }

      const tipo = detectarTipoProyecto(`${titulo} ${detalleExtra}`);
      const finFinal = fechas.modo === "rango" ? fechas.fin : "";
      const detalleFinal = [detalleExtra, nota ? mejorarRedaccion(nota) : ""].filter(Boolean).join("\n");

      datos.elaborados.unshift({
        id: crearId("e"),
        texto: titulo,
        tipo,
        inicio: fechas.inicio,
        fin: finFinal,
        detalle: detalleFinal,
        completado: false
      });

      if (nota) {
        guardarNotaElaborada(nota, titulo, fechas.inicio);
      }

      guardarDatos();
      renderizarTodo();

      const resp = [
        `Registré el avance «${titulo}» (${tipo})`,
        finFinal ? `del ${formatearFechaCorta(fechas.inicio)} al ${formatearFechaCorta(finFinal)}.` : `para el ${formatearFechaCorta(fechas.inicio)}.`
      ].join(" ");
      return {
        texto: nota ? `${resp}\nTambién guardé tu observación en las notas.` : resp,
        acciones: [{ label: "Ver en Hoy", fn: () => { fechaSeleccionada = fechas.inicio; cambiarVista("hoy"); cerrarOverlay(); } }]
      };
    }

    const tieneIntencionTarea = /\b(tarea|actividad|recorda|elabora|elabores|crea|crees|agrega|agregues|arma|armes|programa|hagas|haceme|poneme|anadi|tengo\s+que|hay\s+que|todos?\s+los?\s+dias|cada\s+dia|diariamente|manana|hoy)\b/.test(normPrin);
    if (tieneIntencionTarea || nota) {
      const conHora = extraerHora(principal);
      const fechas = extraerFechasYRecurrencia(conHora.texto);
      const titulo = limpiarTitulo(fechas.texto, false);

      if (!titulo && nota) {
        const resNota = guardarNotaElaborada(nota, "", fechas.inicio);
        guardarDatos();
        renderizarTodo();
        const donde = resNota.guardoHoy && resNota.guardoManana ? "hoy y mañana" : formatearFechaCorta(fechas.inicio);
        return { texto: `Guardé tu nota en ${donde}.`, acciones: [] };
      }

      if (!titulo) {
        return { texto: "No alcancé a captar el nombre de la tarea. Decime algo como «creá una tarea para mañana estudiar».", acciones: [] };
      }

      const categoria = detectarCategoria(titulo);
      datos.tareas.push({
        id: crearId("t"),
        texto: titulo,
        hora: conHora.hora,
        modo: fechas.modo,
        categoria,
        inicio: fechas.inicio,
        fin: fechas.fin
      });

      let notaResumen = "";
      if (nota) {
        const resNota = guardarNotaElaborada(nota, titulo, fechas.inicio);
        if (resNota.guardoHoy && resNota.guardoManana) {
          notaResumen = `\nNotas: dejé la observación inicial en ${formatearFechaCorta(fechas.inicio)} y el seguimiento en ${formatearFechaCorta(sumarDias(fechas.inicio, 1))}.`;
        } else if (resNota.guardoManana) {
          notaResumen = `\nNotas: dejé el seguimiento en ${formatearFechaCorta(sumarDias(fechas.inicio, 1))}.`;
        } else if (resNota.guardoHoy) {
          notaResumen = `\nNotas: guardé la nota elaborada en ${formatearFechaCorta(fechas.inicio)}.`;
        }
      }

      guardarDatos();
      renderizarTodo();

      let alcance = `el ${formatearFechaCorta(fechas.inicio)}`;
      if (fechas.esDiaria) alcance = "todos los días (marcable por fecha)";
      else if (fechas.modo === "rango") alcance = `del ${formatearFechaCorta(fechas.inicio)} al ${formatearFechaCorta(fechas.fin)}`;

      return {
        texto: `Listo, creé la tarea «${titulo}» (${categoria}) para ${alcance} a las ${conHora.hora}.${notaResumen}\n¿Querés agregar algo más o lo dejamos así?`,
        acciones: [
          { label: "Ver Hoy", fn: () => { fechaSeleccionada = fechas.inicio; cambiarVista("hoy"); cerrarOverlay(); } },
          { label: "Ver calendario", fn: () => { inspFecha = fechas.inicio; cambiarVista("calendario"); cerrarOverlay(); } }
        ]
      };
    }

    return {
      texto: "Te sigo escuchando. Decime si querés crear una tarea (también para todos los días), registrar un proyecto, anotar algo o pedirme una idea concreta para arrancar.",
      acciones: []
    };
  }

  function cargarVoces() {
    if (!("speechSynthesis" in window)) return;
    vocesCargadas = window.speechSynthesis.getVoices();
  }

  if ("speechSynthesis" in window) {
    cargarVoces();
    window.speechSynthesis.onvoiceschanged = cargarVoces;
  }

  function detenerHabla() {
    clearTimeout(timerHabla);
    hablando = false;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        return;
      }
    }
  }

  function hablar(texto, onFin) {
    if (!prefs.vozSalida || !("speechSynthesis" in window)) {
      if (onFin) onFin();
      return;
    }

    const limpio = String(texto || "")
      .replace(/[«»•]/g, "")
      .replace(/\n+/g, ". ")
      .slice(0, 420);

    detenerHabla();
    hablando = true;
    detenerReconocimiento(true);
    actualizarUi();

    const utter = new SpeechSynthesisUtterance(limpio);
    utter.lang = "es-ES";
    utter.rate = 1.03;
    const voz = vocesCargadas.find((v) => /^es-(PY|AR|UY|MX|US|419)/i.test(v.lang)) ||
      vocesCargadas.find((v) => /^es/i.test(v.lang));
    if (voz) utter.voice = voz;

    let cerrado = false;
    const finalizar = () => {
      if (cerrado) return;
      cerrado = true;
      clearTimeout(timerHabla);
      hablando = false;
      actualizarUi();
      if (abierto && sesionVoz && !micSilenciado) {
        programarReinicio(260);
      }
      if (onFin) onFin();
    };

    utter.onend = finalizar;
    utter.onerror = finalizar;
    timerHabla = setTimeout(finalizar, Math.min(20000, Math.max(4000, limpio.length * 78)));
    window.speechSynthesis.speak(utter);
  }

  const fab = document.createElement("button");
  fab.type = "button";
  fab.id = "charlie-fab";
  fab.className = "charlie-fab";
  fab.setAttribute("aria-label", "Abrir Charlie");

  const fabOrb = document.createElement("span");
  fabOrb.className = "charlie-fab-orb";
  fabOrb.appendChild(crearSvg([
    { tag: "path", attrs: { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" } },
    { tag: "path", attrs: { d: "M19 10v2a7 7 0 0 1-14 0v-2" } },
    { tag: "line", attrs: { x1: "12", y1: "19", x2: "12", y2: "22" } }
  ]));
  const fabLabel = document.createElement("span");
  fabLabel.className = "charlie-fab-label";
  fabLabel.textContent = "Charlie";
  fab.append(fabOrb, fabLabel);

  const overlay = document.createElement("div");
  overlay.id = "charlie-overlay";
  overlay.className = "charlie-overlay";
  overlay.hidden = true;

  const stage = document.createElement("div");
  stage.className = "charlie-stage";
  stage.setAttribute("role", "dialog");
  stage.setAttribute("aria-modal", "true");
  stage.setAttribute("aria-label", "Asistente Charlie");

  const head = document.createElement("div");
  head.className = "charlie-head";

  const headLeft = document.createElement("div");
  headLeft.className = "charlie-head-left";
  const badgeDot = document.createElement("span");
  badgeDot.className = "charlie-badge-dot";
  const headTitleWrap = document.createElement("div");
  headTitleWrap.className = "charlie-head-title";
  const titleEl = document.createElement("strong");
  titleEl.textContent = "Charlie";
  const statusEl = document.createElement("span");
  statusEl.className = "charlie-status";
  headTitleWrap.append(titleEl, statusEl);
  headLeft.append(badgeDot, headTitleWrap);

  const headActions = document.createElement("div");
  headActions.className = "charlie-head-actions";

  const btnModoEnvio = document.createElement("button");
  btnModoEnvio.type = "button";
  btnModoEnvio.className = "charlie-pill-btn";
  btnModoEnvio.title = "Cambiar entre envío manual o automático por pausa";

  const btnVoz = document.createElement("button");
  btnVoz.type = "button";
  btnVoz.className = "charlie-pill-btn";
  btnVoz.setAttribute("aria-label", "Activar o silenciar voz de Charlie");
  btnVoz.appendChild(crearSvg([
    { tag: "polygon", attrs: { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" } },
    { tag: "path", attrs: { d: "M15.54 8.46a5 5 0 0 1 0 7.07" } }
  ]));
  const vozLabel = document.createElement("span");
  vozLabel.textContent = "Voz";
  btnVoz.appendChild(vozLabel);

  const btnCerrar = document.createElement("button");
  btnCerrar.type = "button";
  btnCerrar.className = "charlie-close-btn";
  btnCerrar.setAttribute("aria-label", "Cerrar Charlie");
  btnCerrar.textContent = "×";

  headActions.append(btnModoEnvio, btnVoz, btnCerrar);
  head.append(headLeft, headActions);

  const messagesBox = document.createElement("div");
  messagesBox.className = "charlie-messages";

  const orbZone = document.createElement("div");
  orbZone.className = "charlie-orb-zone";
  const orbBtn = document.createElement("button");
  orbBtn.type = "button";
  orbBtn.className = "charlie-orb-btn";
  orbBtn.setAttribute("aria-label", "Activar, pausar o interrumpir voz");
  const orbHalo = document.createElement("span");
  orbHalo.className = "charlie-orb-halo";
  const orbCore = document.createElement("span");
  orbCore.className = "charlie-orb-core";
  orbBtn.append(orbHalo, orbCore);
  const orbHint = document.createElement("span");
  orbHint.className = "charlie-orb-hint";
  orbZone.append(orbBtn, orbHint);

  const composerWrap = document.createElement("div");
  composerWrap.className = "charlie-composer-wrap";

  const countdown = document.createElement("div");
  countdown.className = "charlie-countdown";
  const countdownFill = document.createElement("span");
  countdownFill.className = "charlie-countdown-fill";
  countdown.appendChild(countdownFill);

  const quickRow = document.createElement("div");
  quickRow.className = "charlie-quick-row";
  for (const s of ["¿Qué tengo hoy?", "Dame una idea", "Abrir calendario", "Ver historial"]) {
    const qb = document.createElement("button");
    qb.type = "button";
    qb.className = "charlie-quick-btn";
    qb.textContent = s;
    qb.addEventListener("click", () => enviarMensaje(s));
    quickRow.appendChild(qb);
  }

  const form = document.createElement("form");
  form.className = "charlie-bar";

  const btnClear = document.createElement("button");
  btnClear.type = "button";
  btnClear.className = "charlie-icon-circle clear";
  btnClear.setAttribute("aria-label", "Borrar texto");
  btnClear.title = "Borrar borrador";
  btnClear.appendChild(crearSvg([
    { tag: "path", attrs: { d: "M3 6h18" } },
    { tag: "path", attrs: { d: "M8 6V4h8v2" } },
    { tag: "path", attrs: { d: "M19 6l-1 14H6L5 6" } }
  ]));

  const input = document.createElement("textarea");
  input.className = "charlie-input";
  input.rows = 1;
  input.placeholder = "Escribí o hablá con calma con Charlie...";

  const barActions = document.createElement("div");
  barActions.className = "charlie-bar-actions";

  const btnMic = document.createElement("button");
  btnMic.type = "button";
  btnMic.className = "charlie-icon-circle";
  btnMic.setAttribute("aria-label", "Activar o silenciar micrófono");
  btnMic.title = "Activar o silenciar micrófono";

  const btnSend = document.createElement("button");
  btnSend.type = "submit";
  btnSend.className = "charlie-icon-circle send";
  btnSend.setAttribute("aria-label", "Enviar mensaje");
  btnSend.title = "Enviar ahora";
  btnSend.appendChild(crearSvg([
    { tag: "path", attrs: { d: "M12 19V5" } },
    { tag: "path", attrs: { d: "m6 11 6-6 6 6" } }
  ]));

  barActions.append(btnMic, btnSend);
  form.append(btnClear, input, barActions);
  composerWrap.append(countdown, quickRow, form);
  stage.append(head, messagesBox, orbZone, composerWrap);
  overlay.appendChild(stage);
  document.body.append(fab, overlay);

  function renderIconoMic() {
    btnMic.replaceChildren();
    if (sesionVoz && !micSilenciado) {
      btnMic.appendChild(crearSvg([
        { tag: "path", attrs: { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" } },
        { tag: "path", attrs: { d: "M19 10v2a7 7 0 0 1-14 0v-2" } },
        { tag: "line", attrs: { x1: "12", y1: "19", x2: "12", y2: "22" } }
      ]));
    } else {
      btnMic.appendChild(crearSvg([
        { tag: "line", attrs: { x1: "2", y1: "2", x2: "22", y2: "22" } },
        { tag: "path", attrs: { d: "M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" } },
        { tag: "path", attrs: { d: "M5 10v2a7 7 0 0 0 12 5" } },
        { tag: "path", attrs: { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33" } },
        { tag: "path", attrs: { d: "M9 9v3a3 3 0 0 0 5.12 2.12" } },
        { tag: "line", attrs: { x1: "12", y1: "19", x2: "12", y2: "22" } }
      ]));
    }
  }

  function autoAjustarAltura() {
    input.style.height = "auto";
    input.style.height = `${Math.min(118, Math.max(38, input.scrollHeight))}px`;
  }

  function actualizarUi() {
    const escuchando = sesionVoz && !micSilenciado && !hablando;
    const tieneTexto = Boolean(input.value.trim());
    const modo = modoActual();

    fab.classList.toggle("activo", abierto && (escuchando || hablando));
    badgeDot.className = `charlie-badge-dot ${hablando ? "hablando" : escuchando ? "escuchando" : micSilenciado ? "silenciado" : ""}`.trim();
    orbBtn.className = `charlie-orb-btn ${hablando ? "hablando" : escuchando ? "escuchando" : "silenciado"}${captando && escuchando ? " captando" : ""}`;

    btnMic.classList.toggle("mic-on", sesionVoz && !micSilenciado);
    btnMic.classList.toggle("mic-off", sesionVoz && micSilenciado);
    renderIconoMic();

    btnClear.disabled = !tieneTexto;
    btnSend.disabled = !tieneTexto;

    btnModoEnvio.textContent = modo.label;
    btnModoEnvio.classList.toggle("activo", modo.ms > 0);
    btnVoz.classList.toggle("activo", prefs.vozSalida);

    if (hablando) {
      statusEl.textContent = "Hablando...";
      orbHint.textContent = "Tocá el orbe si querés interrumpirme y hablar.";
    } else if (!SpeechRec) {
      statusEl.textContent = "Modo texto activo";
      orbHint.textContent = "Para voz continua usá Chrome o Edge.";
    } else if (escuchando) {
      statusEl.textContent = modo.ms > 0 ? `Escucha continua (${modo.label})` : "Escucha continua (no se envía solo)";
      orbHint.textContent = tieneTexto
        ? (modo.ms > 0 ? "Seguí hablando o esperá la barra para enviar." : "Podés pausar tranquilo. Tocá ↑ cuando termines.")
        : "Te escucho. Hablá con calma y hacé las pausas que necesites.";
    } else if (sesionVoz && micSilenciado) {
      statusEl.textContent = "Micrófono silenciado";
      orbHint.textContent = "Micrófono en pausa. Tocá el orbe para seguir hablando.";
    } else {
      statusEl.textContent = "Listo para conversar";
      orbHint.textContent = "Tocá el orbe o el micrófono para iniciar la charla continua.";
    }
  }

  function cancelarCountdown() {
    clearTimeout(timerCountdown);
    timerCountdown = null;
    countdown.classList.remove("activo");
    countdownFill.style.transition = "none";
    countdownFill.style.transform = "scaleX(0)";
  }

  function reprogramarCountdown() {
    cancelarCountdown();
    const modo = modoActual();
    if (modo.ms <= 0 || !sesionVoz || micSilenciado || hablando) return;
    if (!input.value.trim()) return;

    countdown.classList.add("activo");
    countdownFill.style.transition = "none";
    countdownFill.style.transform = "scaleX(1)";
    void countdownFill.offsetWidth;
    countdownFill.style.transition = `transform ${modo.ms}ms linear`;
    countdownFill.style.transform = "scaleX(0)";

    timerCountdown = setTimeout(() => {
      timerCountdown = null;
      countdown.classList.remove("activo");
      const texto = input.value.trim();
      if (texto && sesionVoz && !micSilenciado && !hablando) {
        enviarMensaje(texto);
      }
    }, modo.ms);
  }

  function unirBorrador() {
    return [borradorBase, finalesSesion, parcialSesion].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  function detenerReconocimiento(conservarBorrador) {
    clearTimeout(timerReinicio);
    clearTimeout(timerCaptando);
    clearTimeout(timerReciclarEdicion);
    captando = false;

    if (conservarBorrador) {
      borradorBase = [borradorBase, finalesSesion].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    }
    finalesSesion = "";
    parcialSesion = "";

    if (rec) {
      const instancia = rec;
      rec = null;
      instancia.onstart = null;
      instancia.onresult = null;
      instancia.onerror = null;
      instancia.onend = null;
      try {
        instancia.stop();
      } catch {
        return;
      }
    }
  }

  function programarReinicio(ms) {
    clearTimeout(timerReinicio);
    timerReinicio = setTimeout(() => {
      if (abierto && sesionVoz && !micSilenciado && !hablando && !rec) {
        iniciarReconocimiento();
      }
    }, ms);
  }

  function iniciarReconocimiento() {
    if (!SpeechRec || !abierto || !sesionVoz || micSilenciado || hablando || rec) return;
    ultimoInicioMs = Date.now();

    const instancia = new SpeechRec();
    instancia.lang = "es-AR";
    instancia.continuous = true;
    instancia.interimResults = true;
    instancia.maxAlternatives = 1;

    instancia.onstart = () => {
      actualizarUi();
    };

    instancia.onresult = (event) => {
      let nuevosFinales = "";
      let nuevosParciales = "";
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const chunk = String(res[0] && res[0].transcript ? res[0].transcript : "").trim();
        if (!chunk) continue;
        if (res.isFinal) nuevosFinales += (nuevosFinales ? " " : "") + chunk;
        else nuevosParciales += (nuevosParciales ? " " : "") + chunk;
      }

      finalesSesion = nuevosFinales;
      parcialSesion = nuevosParciales;
      input.value = unirBorrador();
      autoAjustarAltura();

      captando = true;
      clearTimeout(timerCaptando);
      timerCaptando = setTimeout(() => {
        captando = false;
        actualizarUi();
      }, 650);

      reprogramarCountdown();
      actualizarUi();
    };

    instancia.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        sesionVoz = false;
        micSilenciado = true;
        cancelarCountdown();
        detenerReconocimiento(true);
        agregarBurbuja("bot", "Necesito permiso de micrófono en el navegador para poder escucharte. Revisá el ícono del candado arriba en la dirección.");
        actualizarUi();
        return;
      }
      if (event.error === "audio-capture") {
        sesionVoz = false;
        micSilenciado = true;
        cancelarCountdown();
        detenerReconocimiento(true);
        agregarBurbuja("bot", "No detecté ningún micrófono conectado o disponible.");
        actualizarUi();
      }
    };

    instancia.onend = () => {
      if (rec === instancia) rec = null;
      borradorBase = [borradorBase, finalesSesion].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
      finalesSesion = "";
      parcialSesion = "";
      captando = false;

      if (abierto && sesionVoz && !micSilenciado && !hablando) {
        const duroPoco = Date.now() - ultimoInicioMs < 900;
        programarReinicio(duroPoco ? 700 : 180);
      }
      actualizarUi();
    };

    rec = instancia;
    try {
      instancia.start();
    } catch {
      rec = null;
      programarReinicio(600);
    }
    actualizarUi();
  }

  function agregarBurbuja(autor, texto, acciones, stream) {
    const bubble = document.createElement("div");
    bubble.className = `charlie-msg ${autor}`;
    const copy = document.createElement("div");
    bubble.appendChild(copy);
    messagesBox.appendChild(bubble);

    const mostrarAcciones = () => {
      if (Array.isArray(acciones) && acciones.length > 0) {
        const row = document.createElement("div");
        row.className = "charlie-msg-actions";
        for (const ac of acciones) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "charlie-chip-btn";
          b.textContent = ac.label;
          b.addEventListener("click", ac.fn);
          row.appendChild(b);
        }
        bubble.appendChild(row);
      }
      messagesBox.scrollTop = messagesBox.scrollHeight;
    };

    if (!stream || !texto) {
      copy.textContent = texto;
      mostrarAcciones();
      return;
    }

    clearInterval(timerStream);
    const palabras = String(texto).split(" ");
    let idx = 0;
    timerStream = setInterval(() => {
      const paso = palabras.length > 28 ? 2 : 1;
      idx = Math.min(palabras.length, idx + paso);
      copy.textContent = palabras.slice(0, idx).join(" ");
      messagesBox.scrollTop = messagesBox.scrollHeight;
      if (idx >= palabras.length) {
        clearInterval(timerStream);
        timerStream = null;
        mostrarAcciones();
      }
    }, 36);
  }

  function limpiarBorrador() {
    cancelarCountdown();
    borradorBase = "";
    finalesSesion = "";
    parcialSesion = "";
    input.value = "";
    autoAjustarAltura();
    if (rec) {
      detenerReconocimiento(false);
      if (abierto && sesionVoz && !micSilenciado && !hablando) {
        programarReinicio(150);
      }
    }
    actualizarUi();
  }

  function enviarMensaje(textoCrudo) {
    if (enviando) return;
    const limpio = String(textoCrudo !== undefined ? textoCrudo : input.value).trim();
    if (!limpio) return;
    if (typeof usuarioActivo === "undefined" || !usuarioActivo) return;

    enviando = true;
    cancelarCountdown();
    clearInterval(timerStream);
    detenerReconocimiento(false);
    borradorBase = "";
    finalesSesion = "";
    parcialSesion = "";
    input.value = "";
    autoAjustarAltura();

    agregarBurbuja("user", limpio);
    const respuesta = procesarComando(limpio);
    agregarBurbuja("bot", respuesta.texto, respuesta.acciones, true);
    actualizarUi();
    hablar(respuesta.texto);
    enviando = false;
  }

  function activarMic() {
    if (!SpeechRec) {
      agregarBurbuja("bot", "Este navegador no admite reconocimiento de voz continuo. Probá en Chrome o Edge, o escribime abajo.");
      return;
    }
    detenerHabla();
    sesionVoz = true;
    micSilenciado = false;
    borradorBase = input.value.trim();
    finalesSesion = "";
    parcialSesion = "";
    iniciarReconocimiento();
    actualizarUi();
  }

  function silenciarMic() {
    micSilenciado = true;
    cancelarCountdown();
    detenerReconocimiento(true);
    actualizarUi();
  }

  function alternarMic() {
    if (hablando) {
      activarMic();
      return;
    }
    if (!sesionVoz || micSilenciado) activarMic();
    else silenciarMic();
  }

  function abrirOverlay() {
    abierto = true;
    overlay.hidden = false;
    actualizarUi();
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function cerrarOverlay() {
    abierto = false;
    overlay.hidden = true;
    cancelarCountdown();
    detenerHabla();
    clearInterval(timerStream);
    detenerReconocimiento(true);
    sesionVoz = false;
    micSilenciado = false;
    actualizarUi();
  }

  fab.addEventListener("click", () => {
    if (abierto) cerrarOverlay();
    else abrirOverlay();
  });

  btnCerrar.addEventListener("click", cerrarOverlay);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) cerrarOverlay();
  });

  orbBtn.addEventListener("click", alternarMic);
  btnMic.addEventListener("click", alternarMic);
  btnClear.addEventListener("click", limpiarBorrador);

  btnModoEnvio.addEventListener("click", () => {
    const idx = MODOS_ENVIO.findIndex((m) => m.id === prefs.modoEnvio);
    prefs.modoEnvio = MODOS_ENVIO[(idx + 1) % MODOS_ENVIO.length].id;
    guardarPrefs();
    cancelarCountdown();
    if (modoActual().ms > 0 && sesionVoz && !micSilenciado && !hablando && input.value.trim()) {
      reprogramarCountdown();
    }
    actualizarUi();
  });

  btnVoz.addEventListener("click", () => {
    prefs.vozSalida = !prefs.vozSalida;
    guardarPrefs();
    if (!prefs.vozSalida) {
      detenerHabla();
      if (abierto && sesionVoz && !micSilenciado) programarReinicio(220);
    }
    actualizarUi();
  });

  input.addEventListener("input", () => {
    autoAjustarAltura();
    borradorBase = input.value;
    finalesSesion = "";
    parcialSesion = "";
    if (rec) {
      detenerReconocimiento(false);
      clearTimeout(timerReciclarEdicion);
      timerReciclarEdicion = setTimeout(() => {
        if (abierto && sesionVoz && !micSilenciado && !hablando) {
          borradorBase = input.value.trim();
          iniciarReconocimiento();
        }
      }, 900);
    }
    reprogramarCountdown();
    actualizarUi();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarMensaje(input.value);
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    enviarMensaje(input.value);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && abierto) cerrarOverlay();
  });

  agregarBurbuja("bot", "Hola, soy Charlie. Tocá el orbe para hablar en charla continua: podés hacer pausas sin que se corte y mandarlo cuando termines, o cambiar arriba a envío automático de 4 o 6 segundos.");
  actualizarUi();
})();