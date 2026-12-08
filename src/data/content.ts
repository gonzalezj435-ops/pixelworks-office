import type {
  AgentDef,
  Approval,
  BriefTask,
  CalendarEvent,
  Message,
  RoomDef,
  Task
} from "../types";

export const ROOMS: RoomDef[] = [
  {
    id: "recepcion",
    name: "Recepción",
    short: "Lobby",
    floor: 0,
    col: 0,
    icon: "home",
    accent: "#e8b04b",
    desc: "Entrada principal, recepción y sala de espera de PixelWorks."
  },
  {
    id: "aprobaciones",
    name: "Aprobaciones",
    short: "Aprobaciones",
    floor: 1,
    col: 0,
    icon: "check",
    accent: "#4fc27a",
    desc: "Centro de autorizaciones: lo que los agentes no pueden hacer solos."
  },
  {
    id: "informes",
    name: "Informes",
    short: "Informes",
    floor: 1,
    col: 1,
    icon: "chart",
    accent: "#4aa3e8",
    desc: "Métricas, resultados y reportes de cada cliente."
  },
  {
    id: "produccion",
    name: "Producción",
    short: "Producción",
    floor: 1,
    col: 2,
    icon: "brush",
    accent: "#d96bb1",
    desc: "Estudio creativo, calendario de contenido y campañas."
  },
  {
    id: "inmobiliaria",
    name: "Cliente: Inmobiliaria",
    short: "Inmobiliaria",
    floor: 2,
    col: 0,
    icon: "house",
    accent: "#e8a04b",
    desc: "Oficina del cliente inmobiliario: propiedades, campañas y CRM."
  },
  {
    id: "restaurante",
    name: "Cliente: Restaurante",
    short: "Restaurante",
    floor: 2,
    col: 1,
    icon: "food",
    accent: "#e86a4b",
    desc: "Oficina del cliente gastronómico: contenido, redes y promociones."
  },
  {
    id: "tienda",
    name: "Cliente: Tienda Tech",
    short: "Tienda Tech",
    floor: 2,
    col: 2,
    icon: "game",
    accent: "#8b6cf0",
    desc: "Oficina del cliente tecnológico: ecommerce, gaming y atención."
  },
  {
    id: "direccion",
    name: "Dirección",
    short: "Dirección",
    floor: 3,
    col: 0,
    icon: "crown",
    accent: "#f0c24b",
    desc: "Oficina privada del dueño de PixelWorks y vista general de la agencia."
  },
  {
    id: "agentes",
    name: "Sala de Agentes IA",
    short: "Agentes IA",
    floor: 3,
    col: 1,
    icon: "robot",
    accent: "#4ad6c2",
    desc: "Los agentes de IA trabajan, colaboran y esperan instrucciones."
  },
  {
    id: "reuniones",
    name: "Sala de Reuniones",
    short: "Reuniones",
    floor: 3,
    col: 2,
    icon: "people",
    accent: "#b58cf0",
    desc: "Reuniones con clientes, presentaciones y decisiones."
  }
];

export const AGENTS: AgentDef[] = [
  {
    id: "luna",
    name: "Luna",
    role: "Diseñadora visual",
    roomId: "produccion",
    status: "trabajando",
    task: "Rediseño del catálogo Tienda Tech",
    shirt: "#8b5cf6",
    hair: "#2b2338",
    skin: "#f0c49a",
    accent: "#d9b8ff",
    bio: "Piezas gráficas, sistemas visuales y adaptaciones para cada canal."
  },
  {
    id: "max",
    name: "Max",
    role: "Analista de datos",
    roomId: "informes",
    status: "pensando",
    task: "Informe mensual de Restaurante",
    shirt: "#3b82f6",
    hair: "#6b4a2a",
    skin: "#e0ac85",
    accent: "#a9d1ff",
    bio: "Cruza métricas, ventas y reseñas para convertir datos en decisiones."
  },
  {
    id: "alex",
    name: "Alex",
    role: "Community Manager",
    roomId: "agentes",
    status: "trabajando",
    task: "Calendario de contenido de Inmobiliaria",
    shirt: "#34a853",
    hair: "#171b26",
    skin: "#c98b62",
    accent: "#b2f0c4",
    bio: "Redes, comunidad y calendario editorial. Coordina copy, imagen e investigación."
  },
  {
    id: "nova",
    name: "Nova",
    role: "Ejecutiva de cuentas",
    roomId: "direccion",
    status: "aprobacion",
    task: "Esperando aprobación de presupuesto",
    shirt: "#ef5b5b",
    hair: "#d9a441",
    skin: "#f2c9a0",
    accent: "#ffc2c2",
    bio: "Relación con clientes, propuestas y control de presupuesto."
  },
  {
    id: "mila",
    name: "Mila",
    role: "Especialista en KPIs",
    roomId: "informes",
    status: "trabajando",
    task: "KPIs semanales de las tres cuentas",
    shirt: "#4aa3e8",
    hair: "#2f3f5a",
    skin: "#f0c49a",
    accent: "#8fe9ff",
    bio: "Arma el tablero de métricas, detecta desvíos y prepara el resumen ejecutivo."
  },
  {
    id: "bruno",
    name: "Bruno",
    role: "Investigador",
    roomId: "informes",
    status: "pensando",
    task: "Tendencias para la campaña de verano",
    shirt: "#5f7f9e",
    hair: "#4a3524",
    skin: "#d9a077",
    accent: "#c9e6ff",
    bio: "Investiga mercado, competencia y referencias antes de producir contenido."
  },
  {
    id: "sofia",
    name: "Sofía",
    role: "Copywriter",
    roomId: "produccion",
    status: "trabajando",
    task: "Copys del menú de diciembre",
    shirt: "#d96bb1",
    hair: "#7a3b5a",
    skin: "#f2c9a0",
    accent: "#ffd9f0",
    bio: "Escribe copys, guiones y mensajes con la voz de cada marca."
  },
  {
    id: "eva",
    name: "Eva",
    role: "Control de calidad",
    roomId: "produccion",
    status: "esperando",
    task: "Revisión del catálogo Tienda Tech",
    shirt: "#4fc27a",
    hair: "#2b2338",
    skin: "#e0ac85",
    accent: "#b2f0c4",
    bio: "Revisa precios, nombres, medidas y coherencia antes de publicar."
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: "t1",
    title: "Calendario de contenido · Inmobiliaria",
    agentId: "alex",
    status: "en curso",
    due: "04 dic",
    client: "Inmobiliaria"
  },
  {
    id: "t2",
    title: "Informe mensual · Restaurante",
    agentId: "max",
    status: "en curso",
    due: "09 dic",
    client: "Restaurante"
  },
  {
    id: "t3",
    title: "Rediseño de catálogo · Tienda Tech",
    agentId: "luna",
    status: "en curso",
    due: "11 dic",
    client: "Tienda Tech"
  },
  {
    id: "t4",
    title: "Propuesta campaña de verano",
    agentId: "nova",
    status: "pendiente",
    due: "05 dic",
    client: "Inmobiliaria"
  },
  {
    id: "t5",
    title: "Responder reseñas de Google",
    agentId: "alex",
    status: "hecho",
    due: "01 dic",
    client: "Restaurante"
  },
  {
    id: "t6",
    title: "Optimizar ficha de producto",
    agentId: "luna",
    status: "hecho",
    due: "30 nov",
    client: "Tienda Tech"
  }
];

export const INITIAL_APPROVALS: Approval[] = [
  {
    id: "a1",
    title: "Publicar campaña «Verano en el barrio»",
    detail:
      "Alex preparó 4 publicaciones y 2 reels para Inmobiliaria. Falta autorización para publicar en Instagram y Facebook.",
    agentId: "alex",
    risk: "medio",
    status: "pendiente"
  },
  {
    id: "a2",
    title: "Aumentar presupuesto publicitario a $250.000",
    detail:
      "Nova propone subir el presupuesto mensual de Meta Ads para Tienda Tech. Impacta el margen de la cuenta.",
    agentId: "nova",
    risk: "alto",
    status: "pendiente"
  },
  {
    id: "a3",
    title: "Enviar newsletter a 1.240 contactos",
    detail:
      "Luna terminó el diseño del correo de fin de año. Requiere aprobación antes de enviarlo a la base de clientes.",
    agentId: "luna",
    risk: "medio",
    status: "pendiente"
  }
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: "m1",
    from: "Inmobiliaria · Carla Ruiz",
    subject: "¿Podemos adelantar la campaña?",
    body:
      "Hola equipo, necesitamos que la campaña de verano salga antes del 12. ¿Se puede adelantar el calendario? Tenemos tres propiedades nuevas para mostrar.",
    time: "hace 12 min",
    read: false,
    client: "Inmobiliaria"
  },
  {
    id: "m2",
    from: "Restaurante · Diego Soto",
    subject: "Fotos nuevas del menú",
    body:
      "Les mandé las fotos del menú de diciembre. Si quieren pasar a grabar el reel, cualquier día antes de las 16:00 estamos disponibles.",
    time: "hace 48 min",
    read: false,
    client: "Restaurante"
  },
  {
    id: "m3",
    from: "Tienda Tech · Paula Vega",
    subject: "Stock del teclado RGB",
    body:
      "Llegó stock nuevo del teclado. ¿Podemos hacer una historia mostrando el unboxing esta semana?",
    time: "hace 2 h",
    read: true,
    client: "Tienda Tech"
  },
  {
    id: "m4",
    from: "Luna · Agente IA",
    subject: "Calendario listo para revisar",
    body:
      "Dejé el calendario de contenido de diciembre en Producción. Necesito tu visto bueno antes de programar las piezas.",
    time: "hace 3 h",
    read: true
  },
  {
    id: "m5",
    from: "Max · Agente IA",
    subject: "Informe de Restaurante terminado",
    body:
      "El informe mensual está listo. El alcance creció 18% y las reseñas subieron de 4,3 a 4,6. Lo dejé en Informes.",
    time: "ayer",
    read: true
  }
];

export const CALENDAR_EVENTS: CalendarEvent[] = [
  { day: 2, title: "Onboarding Tienda Tech", kind: "reunion" },
  { day: 4, title: "Publicar reel Inmobiliaria", kind: "contenido" },
  { day: 5, title: "Entrega propuesta verano", kind: "entrega" },
  { day: 7, title: "Reunión semanal de agentes", kind: "reunion" },
  { day: 9, title: "Informe mensual Restaurante", kind: "entrega" },
  { day: 11, title: "Catálogo Tienda Tech", kind: "entrega" },
  { day: 12, title: "Lanzamiento campaña Verano", kind: "campana" },
  { day: 15, title: "Revisión de métricas", kind: "reunion" },
  { day: 18, title: "Sesión de fotos Restaurante", kind: "contenido" },
  { day: 22, title: "Cierre creativo del mes", kind: "entrega" },
  { day: 28, title: "Reporte trimestral", kind: "entrega" }
];

export const STATUS_LABEL: Record<string, string> = {
  trabajando: "Trabajando",
  pensando: "Pensando",
  reunion: "En reunión",
  esperando: "Esperando instrucciones",
  aprobacion: "Necesita aprobación",
  completado: "Tarea completada"
};

/* ======================= BRIEF DE CAMILA ======================= */

export const INITIAL_BRIEFS: BriefTask[] = [
  {
    id: "b1",
    time: "08:30",
    title: "Revisar los KPIs de la semana",
    detail:
      "Mila consolida alcance, leads y conversión de las tres cuentas. Necesitas el resumen antes de la reunión de las 10.",
    kind: "metricas",
    agentId: "mila",
    delegable: true,
    priority: "alta",
    status: "pendiente",
    result:
      "KPIs listos: alcance +18%, 128 leads en Inmobiliaria, conversión 3,8% en Tienda Tech y reseñas 4,6★ en Restaurante. Dos cuentas van sobre objetivo; Restaurante necesita una pieza extra esta semana."
  },
  {
    id: "b2",
    time: "09:00",
    title: "Contenido de diciembre para Restaurante",
    detail:
      "Alex coordina la parrilla. Bruno investiga tendencias, Sofía escribe los copys y Luna prepara las piezas. Tú solo apruebas la versión final.",
    client: "Restaurante",
    kind: "contenido",
    agentId: "alex",
    delegable: true,
    priority: "alta",
    status: "pendiente",
    steps: [
      { agentId: "bruno", label: "Investiga tendencias gastronómicas" },
      { agentId: "sofia", label: "Escribe copys y guiones" },
      { agentId: "luna", label: "Diseña piezas y portadas" },
      { agentId: "alex", label: "Arma el calendario y lo deja listo" }
    ],
    result:
      "Calendario de diciembre listo: 8 posts, 4 reels y 2 historias destacadas. Bruno aportó research, Sofía escribió los copys, Luna diseñó las piezas y Alex armó la parrilla. Queda tu aprobación para programar."
  },
  {
    id: "b3",
    time: "10:00",
    title: "Aprobar campaña «Verano en el barrio»",
    detail:
      "Alex tiene 4 publicaciones y 2 reels listos para Inmobiliaria. Publicar requiere tu autorización expresa.",
    client: "Inmobiliaria",
    kind: "aprobacion",
    agentId: "alex",
    delegable: false,
    priority: "alta",
    status: "pendiente",
    action: { panel: "tareas", label: "Revisar aprobación" }
  },
  {
    id: "b4",
    time: "11:00",
    title: "Propuesta de presupuesto · Tienda Tech",
    detail:
      "Nova preparó el escenario de $250.000 para Meta Ads. Mover presupuesto también requiere tu firma.",
    client: "Tienda Tech",
    kind: "propuesta",
    agentId: "nova",
    delegable: false,
    priority: "media",
    status: "pendiente",
    action: { panel: "tareas", label: "Ver propuesta" }
  },
  {
    id: "b5",
    time: "12:00",
    title: "Responder los mensajes de clientes",
    detail:
      "Hay tres consultas abiertas: adelanto de campaña, fotos del menú y stock del teclado RGB.",
    kind: "mensajes",
    agentId: "alex",
    delegable: false,
    priority: "media",
    status: "pendiente",
    action: { panel: "mensajes", label: "Abrir bandeja" }
  },
  {
    id: "b6",
    time: "15:00",
    title: "Control de calidad del catálogo Tienda Tech",
    detail:
      "Eva revisa nombres, precios, medidas y coherencia visual antes de que Luna cierre el catálogo.",
    client: "Tienda Tech",
    kind: "seguimiento",
    agentId: "eva",
    delegable: true,
    priority: "media",
    status: "pendiente",
    result:
      "QA completado: 24 fichas revisadas, 3 precios desactualizados y 2 imágenes con fondo inconsistente. Todo corregido y devuelto a Luna para el cierre."
  },
  {
    id: "b7",
    time: "16:30",
    title: "Cerrar el informe mensual de Restaurante",
    detail:
      "Max cruza alcance, reseñas y ventas para el informe que se entrega mañana a primera hora.",
    client: "Restaurante",
    kind: "metricas",
    agentId: "max",
    delegable: true,
    priority: "baja",
    status: "pendiente",
    result:
      "Informe cerrado: alcance +18%, reseñas de 4,3 a 4,6★ y ticket promedio +7%. Incluye tres recomendaciones para la campaña de enero."
  }
];

export const BRIEF_STATUS_LABEL: Record<string, string> = {
  pendiente: "Pendiente",
  delegada: "Delegada",
  "en-proceso": "En proceso",
  lista: "Resultado listo",
  hecha: "Hecha"
};

export const BRIEF_KIND_LABEL: Record<string, string> = {
  metricas: "Métricas",
  contenido: "Contenido",
  aprobacion: "Aprobación",
  propuesta: "Propuesta",
  mensajes: "Mensajes",
  seguimiento: "Seguimiento"
};
